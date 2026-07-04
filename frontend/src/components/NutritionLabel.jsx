import React from 'react';

export default function NutritionLabel({ data }) {
  if (!data) return null;

  const renderRow = (label, value, percent, isSub = false, isBold = false) => {
    return (
      <div className={`flex justify-between items-baseline text-sm py-[2px] ${isSub ? 'pl-4' : ''} ${isBold ? 'font-bold' : ''}`}>
        <div>
          <span>{label}</span>
          <span className="font-normal ml-1 text-slate-800">{value}</span>
        </div>
        {percent !== undefined && percent !== null && (
          <span className="font-bold">{percent}%</span>
        )}
      </div>
    );
  };

  return (
    <div className="w-full max-w-[340px] bg-white text-black p-4 border-[2px] border-black shadow-xl rounded-sm select-none" style={{ fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }}>
      {/* Title */}
      <h1 className="text-3xl font-extrabold tracking-tight leading-none text-center">Nutrition Facts</h1>
      
      {/* Servings */}
      <div className="text-sm border-t-2 border-black mt-2 pt-1 font-medium">
        <div>{data.servings_per_container || '1'} servings per container</div>
        <div className="flex justify-between font-bold text-base mt-0.5">
          <span>Serving size</span>
          <span>{data.serving_size || '1 portion'}</span>
        </div>
      </div>

      {/* Calories Block */}
      <div className="border-t-[8px] border-black py-1 flex justify-between items-end">
        <div>
          <div className="text-sm font-bold">Amount per serving</div>
          <div className="text-4xl font-extrabold tracking-tighter leading-none">Calories</div>
        </div>
        <div className="text-4xl font-extrabold tracking-tighter leading-none">{data.calories || 0}</div>
      </div>

      {/* Daily Value Intro */}
      <div className="border-t-2 border-black text-[10px] font-bold text-right py-0.5">
        % Daily Value*
      </div>

      {/* Fats */}
      <div className="border-t border-black">
        {renderRow('Total Fat', data.total_fat?.amount || '0g', data.total_fat?.percent_daily_value, false, true)}
      </div>
      <div className="border-t border-slate-300">
        {renderRow('Saturated Fat', data.saturated_fat?.amount || '0g', data.saturated_fat?.percent_daily_value, true, false)}
      </div>
      <div className="border-t border-slate-300">
        {renderRow('Trans Fat', data.trans_fat?.amount || '0g', null, true, false)}
      </div>

      {/* Cholesterol & Sodium */}
      <div className="border-t border-black">
        {renderRow('Cholesterol', data.cholesterol?.amount || '0mg', data.cholesterol?.percent_daily_value, false, true)}
      </div>
      <div className="border-t border-black">
        {renderRow('Sodium', data.sodium?.amount || '0mg', data.sodium?.percent_daily_value, false, true)}
      </div>

      {/* Carbs */}
      <div className="border-t border-black">
        {renderRow('Total Carbohydrate', data.total_carbohydrate?.amount || '0g', data.total_carbohydrate?.percent_daily_value, false, true)}
      </div>
      <div className="border-t border-slate-300">
        {renderRow('Dietary Fiber', data.dietary_fiber?.amount || '0g', data.dietary_fiber?.percent_daily_value, true, false)}
      </div>
      <div className="border-t border-slate-300">
        <div className="flex justify-between items-baseline text-sm py-[2px] pl-4">
          <span>Total Sugars <span className="text-slate-800">{data.total_sugars?.amount || '0g'}</span></span>
          <span></span>
        </div>
      </div>
      {data.added_sugars && (
        <div className="border-t border-slate-200">
          {renderRow(`Includes ${data.added_sugars.amount} Added Sugars`, '', data.added_sugars.percent_daily_value, true, false)}
        </div>
      )}

      {/* Protein */}
      <div className="border-t-[4px] border-black">
        {renderRow('Protein', data.protein?.amount || '0g', data.protein?.percent_daily_value, false, true)}
      </div>

      {/* Micro nutrients */}
      <div className="border-t-[8px] border-black pt-1">
        <div className="border-b border-slate-300">
          {renderRow('Vitamin D', data.vitamin_d?.amount || '0mcg', data.vitamin_d?.percent_daily_value)}
        </div>
        <div className="border-b border-slate-300">
          {renderRow('Calcium', data.calcium?.amount || '0mg', data.calcium?.percent_daily_value)}
        </div>
        <div className="border-b border-slate-300">
          {renderRow('Iron', data.iron?.amount || '0mg', data.iron?.percent_daily_value)}
        </div>
        <div className="border-b border-black">
          {renderRow('Potassium', data.potassium?.amount || '0mg', data.potassium?.percent_daily_value)}
        </div>
      </div>

      {/* Disclaimer footnote */}
      <div className="text-[9px] text-slate-800 leading-tight mt-2 font-normal">
        * The % Daily Value (DV) tells you how much a nutrient in a serving of food contributes to a daily diet. 2,000 calories a day is used for general nutrition advice.
      </div>
    </div>
  );
}
