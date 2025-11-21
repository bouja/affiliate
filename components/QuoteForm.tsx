
import React, { useState, memo } from 'react';
import { FormData } from '../types';
import { Car, Calendar, Shield, CheckCircle, ArrowRight, ArrowLeft, Check } from 'lucide-react';

interface QuoteFormProps {
  onSubmit: (data: FormData) => void;
}

const SelectCard = memo(({ selected, onClick, title, icon: Icon }: any) => (
    <div 
      onClick={onClick}
      className={`cursor-pointer relative p-4 rounded-xl border-2 transition-all duration-200 flex items-center gap-4 ${
        selected 
        ? 'border-green-500 bg-green-50/50 shadow-md' 
        : 'border-slate-200 bg-white hover:border-green-200 hover:shadow-sm'
      }`}
    >
      <div className={`p-3 rounded-full ${selected ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500'}`}>
         {Icon ? <Icon className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
      </div>
      <span className={`font-semibold ${selected ? 'text-green-900' : 'text-slate-700'}`}>{title}</span>
      {selected && <div className="absolute top-4 right-4 text-green-600"><Check className="w-5 h-5" /></div>}
    </div>
));

const InputField = memo(({ label, type, name, value, onChange, placeholder, required = false }: any) => (
    <div className="group">
      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">{label}</label>
      <input 
        type={type} 
        name={name} 
        value={value} 
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="w-full h-14 px-4 bg-slate-50 border-2 border-slate-200 rounded-xl text-lg font-medium text-slate-900 focus:bg-white focus:border-green-500 focus:ring-4 focus:ring-green-500/10 transition-all outline-none placeholder:text-slate-400" 
      />
    </div>
));

const QuoteForm: React.FC<QuoteFormProps> = memo(({ onSubmit }) => {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<FormData>({
    carReg: '',
    usage: 'social',
    estimatedValue: 5000,
    driverAge: 30,
    licenseYears: 5,
    hasNoClaims: true,
    coverageType: 'comprehensive',
    startDate: new Date().toISOString().split('T')[0],
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }));
  };

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(data);
  };

  const Progress = () => (
    <div className="mb-10">
      <div className="flex justify-between items-center mb-4 px-2">
        {['Vehicle', 'Driver', 'Cover'].map((label, idx) => {
            const isActive = step >= idx + 1;
            const isCurrent = step === idx + 1;
            return (
                <div key={label} className={`flex flex-col items-center ${isActive ? 'text-green-600' : 'text-slate-300'}`}>
                   <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mb-2 transition-all duration-500 ${isActive ? 'bg-green-600 text-white shadow-lg shadow-green-200' : 'bg-slate-200 text-slate-500'}`}>
                     {idx + 1}
                   </div>
                   <span className={`text-xs font-bold uppercase tracking-wider ${isCurrent ? 'text-slate-900' : ''}`}>{label}</span>
                </div>
            )
        })}
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden mx-2">
        <div 
          className="h-full bg-gradient-to-r from-green-400 to-green-600 transition-all duration-500 ease-out rounded-full shadow-[0_0_10px_rgba(34,197,94,0.5)]" 
          style={{ width: `${((step-1) / 2) * 100}%` }}
        />
      </div>
    </div>
  );

  return (
    <div className="bg-white rounded-3xl shadow-2xl shadow-slate-200/50 p-6 md:p-12 max-w-2xl mx-auto border border-slate-100 relative overflow-hidden content-visibility-auto">
      {/* Decorative bg blob */}
      <div className="absolute -top-20 -right-20 w-64 h-64 bg-gradient-to-br from-green-50 to-blue-50 rounded-full blur-3xl opacity-60 pointer-events-none will-change-transform"></div>
      
      <div className="relative z-10">
        <div className="text-center mb-8">
            <h2 className="font-display text-3xl font-bold text-slate-900 mb-2">Let's save you money</h2>
            <p className="text-slate-500">Complete this form in less than 3 minutes.</p>
        </div>
        
        <Progress />

        <form onSubmit={handleSubmit}>
          {/* STEP 1: VEHICLE */}
          {step === 1 && (
            <div className="space-y-6 animate-fadeIn">
              <InputField 
                label="Registration Number" 
                type="text" 
                name="carReg" 
                value={data.carReg} 
                onChange={handleChange}
                placeholder="ENTER REG" 
                required 
              />

              <InputField 
                label="Estimated Value ($)" 
                type="number" 
                name="estimatedValue" 
                value={data.estimatedValue} 
                onChange={handleChange}
                required 
              />

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 ml-1">Vehicle Usage</label>
                <div className="grid grid-cols-1 gap-3">
                    <SelectCard 
                        title="Social, Domestic & Pleasure" 
                        selected={data.usage === 'social'} 
                        onClick={() => setData(p => ({...p, usage: 'social'}))}
                    />
                    <SelectCard 
                        title="Commuting to Work" 
                        selected={data.usage === 'commuting'} 
                        onClick={() => setData(p => ({...p, usage: 'commuting'}))}
                    />
                     <SelectCard 
                        title="Business Use" 
                        selected={data.usage === 'business'} 
                        onClick={() => setData(p => ({...p, usage: 'business'}))}
                    />
                </div>
              </div>

              <button 
                type="button" 
                onClick={nextStep}
                className="w-full h-14 bg-slate-900 hover:bg-slate-800 text-white font-bold text-lg rounded-xl flex items-center justify-center transition-all shadow-lg shadow-slate-900/20 mt-4"
              >
                Continue <ArrowRight className="ml-2 w-5 h-5" />
              </button>
            </div>
          )}

          {/* STEP 2: DRIVER */}
          {step === 2 && (
            <div className="space-y-6 animate-fadeIn">
              <div className="grid grid-cols-2 gap-6">
                  <InputField 
                    label="Driver Age" 
                    type="number" 
                    name="driverAge" 
                    value={data.driverAge} 
                    onChange={handleChange}
                    required 
                  />
                  <InputField 
                    label="License Years" 
                    type="number" 
                    name="licenseYears" 
                    value={data.licenseYears} 
                    onChange={handleChange}
                    required 
                  />
              </div>

              <div 
                onClick={() => setData(p => ({...p, hasNoClaims: !p.hasNoClaims}))}
                className={`p-6 rounded-2xl border-2 cursor-pointer transition-all ${data.hasNoClaims ? 'border-green-500 bg-green-50' : 'border-slate-200 bg-slate-50 hover:bg-white'}`}
              >
                 <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className={`w-6 h-6 rounded border flex items-center justify-center ${data.hasNoClaims ? 'bg-green-500 border-green-500' : 'border-slate-300 bg-white'}`}>
                            {data.hasNoClaims && <Check className="w-4 h-4 text-white" />}
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-900">No Claims Bonus</h4>
                            <p className="text-sm text-slate-500">I have 5+ years of no claims</p>
                        </div>
                    </div>
                 </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button" 
                  onClick={prevStep}
                  className="w-1/3 h-14 bg-white border-2 border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl flex items-center justify-center transition-colors"
                >
                  Back
                </button>
                <button 
                  type="button" 
                  onClick={nextStep}
                  className="w-2/3 h-14 bg-slate-900 hover:bg-slate-800 text-white font-bold text-lg rounded-xl flex items-center justify-center transition-all shadow-lg shadow-slate-900/20"
                >
                  Next <ArrowRight className="ml-2 w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: COVERAGE */}
          {step === 3 && (
            <div className="space-y-6 animate-fadeIn">
               <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 ml-1">Select Cover Level</label>
                <div className="grid grid-cols-1 gap-3">
                  {['comprehensive', 'third-party', 'third-party-fire-theft'].map((type) => (
                     <SelectCard 
                        key={type}
                        title={type.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())} 
                        selected={data.coverageType === type} 
                        onClick={() => setData(p => ({...p, coverageType: type as any}))}
                        icon={Shield}
                    />
                  ))}
                </div>
              </div>

              <InputField 
                label="Policy Start Date" 
                type="date" 
                name="startDate" 
                value={data.startDate} 
                onChange={handleChange}
                required 
              />

              <div className="flex gap-4 pt-4">
                <button 
                  type="button" 
                  onClick={prevStep}
                  className="w-1/3 h-14 bg-white border-2 border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl flex items-center justify-center transition-colors"
                >
                  Back
                </button>
                <button 
                  type="submit" 
                  className="w-2/3 h-14 bg-green-600 hover:bg-green-500 text-white font-bold text-lg rounded-xl flex items-center justify-center shadow-xl shadow-green-600/30 transition-all hover:-translate-y-1"
                >
                  Get Quotes Now
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
});

export default QuoteForm;
