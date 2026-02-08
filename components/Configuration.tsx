import React from 'react';
import { Settings, Percent, DollarSign, Clock, Image as ImageIcon } from 'lucide-react';
import { PricingConfig } from '../types';
import { NumericInput } from './NumericInput';

interface Props {
  config: PricingConfig;
  onUpdateConfig: (config: PricingConfig) => void;
}

export const Configuration: React.FC<Props> = ({ config, onUpdateConfig }) => {
  const handleChange = (key: keyof PricingConfig, value: any) => {
    onUpdateConfig({ ...config, [key]: value });
  };

  const inputClass = "w-full bg-white border border-slate-200 text-slate-900 text-sm rounded-xl focus:border-[#FF4500] focus:ring-1 focus:ring-[#FF4500]/20 block p-3.5 transition-all outline-none placeholder:text-slate-300";
  const labelClass = "block mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1";

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">

        {/* Tax Rate */}
        <div className="space-y-2">
          <label className={labelClass}>
            Impostos (ISS/PIS/COFINS)
          </label>
          <NumericInput
            value={config.taxRate}
            onChange={(val) => handleChange('taxRate', val)}
            className={inputClass}
            suffix="%"
          />
          <p className="text-[10px] text-slate-400 font-medium pl-1">Incidência sobre a receita bruta total do projeto.</p>
        </div>

        {/* Admin Overhead */}
        <div className="space-y-2">
          <label className={labelClass}>
            Custos Adm. / Overhead
          </label>
          <NumericInput
            value={config.adminOverhead}
            onChange={(val) => handleChange('adminOverhead', val)}
            className={inputClass}
            suffix="%"
          />
          <p className="text-[10px] text-slate-400 font-medium pl-1">Percentual aplicado sobre o custo direto operacional.</p>
        </div>

        {/* Target Margin */}
        <div className="space-y-2">
          <label className={labelClass}>
            Margem de Lucro Alvo
          </label>
          <NumericInput
            value={config.targetMargin}
            onChange={(val) => handleChange('targetMargin', val)}
            className={`${inputClass} font-bold text-[#FF4500]`}
            suffix="%"
          />
          <p className="text-[10px] text-slate-400 font-medium pl-1">Margem líquida mínima desejada na operação.</p>
        </div>

        {/* Standard Hours */}
        <div className="space-y-2">
          <label className={labelClass}>
            Horas Mensais Padrão
          </label>
          <NumericInput
            value={config.monthlyHours}
            onChange={(val) => handleChange('monthlyHours', val)}
            className={inputClass}
            suffix="hrs"
          />
          <p className="text-[10px] text-slate-400 font-medium pl-1">Base horária para cálculos de alocação.</p>
        </div>
      </div>

      {/* Company Logo URL */}
      <div className="pt-10 border-t border-slate-50">
        <label className={labelClass}>
          Logo da Empresa (URL)
        </label>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-slate-400 group-focus-within:text-[#FF4500] transition-colors">
            <ImageIcon size={16} />
          </div>
          <input
            type="text"
            value={config.companyLogoUrl || ''}
            onChange={(e) => handleChange('companyLogoUrl', e.target.value)}
            className={`${inputClass} pl-11`}
            placeholder="https://sua-empresa.com/logo.png"
          />
        </div>
        <p className="text-[10px] text-slate-400 font-medium pl-1 mt-3 italic leading-relaxed">Dica: Utilize uma URL direta de imagem (PNG/JPG) com fundo transparente ou branco para melhor resultado na exportação de propostas.</p>

        {config.companyLogoUrl && (
          <div className="mt-6 p-6 border border-slate-100 rounded-2xl bg-slate-50/50 flex items-center gap-6 animate-fluid-reveal">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest shrink-0">Logo Preview:</div>
            <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
              <img src={config.companyLogoUrl} alt="Logo Preview" className="h-10 object-contain" onError={(e) => (e.currentTarget.parentElement!.style.display = 'none')} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};