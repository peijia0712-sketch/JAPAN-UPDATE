import React, { useState, useEffect } from 'react';
import { format, parseISO, compareAsc } from 'date-fns';
import { MapPin, Train, Bus, Footprints, Car, Trash2, Plus, Clock, Map, Hourglass, ExternalLink, Link as LinkIcon, Plane } from 'lucide-react';
import { ItineraryItem, TransportMode } from '../types';
import { initialItinerary } from '../data/initialData';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { v4 as uuidv4 } from 'uuid';

const TransportIcon = ({ mode, className }: { mode: TransportMode; className?: string }) => {
  switch (mode) {
    case 'train': return <Train className={className} />;
    case 'bus': return <Bus className={className} />;
    case 'walk': return <Footprints className={className} />;
    case 'taxi': return <Car className={className} />;
    case 'flight': return <Plane className={className} />;
    case 'shinkansen': return <Train className={cn(className, "text-blue-600")} />; // Distinguish Shinkansen
    default: return <MapPin className={className} />;
  }
};

export default function ItineraryView() {
  const [items, setItems] = useState<ItineraryItem[]>(() => {
    const saved = localStorage.getItem('itineraryItems');
    return saved ? JSON.parse(saved) : initialItinerary;
  });
  const [editingItem, setEditingItem] = useState<ItineraryItem | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    localStorage.setItem('itineraryItems', JSON.stringify(items));
  }, [items]);

  // Group items by date
  const groupedItems = items.sort((a, b) => compareAsc(parseISO(a.date + 'T' + a.time), parseISO(b.date + 'T' + b.time))).reduce((acc, item) => {
    if (!acc[item.date]) {
      acc[item.date] = [];
    }
    acc[item.date].push(item);
    return acc;
  }, {} as Record<string, ItineraryItem[]>);

  const dates = Object.keys(groupedItems).sort();

  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除这项行程吗？')) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  const handleSave = (updatedItem: ItineraryItem) => {
    if (isAdding) {
      setItems([...items, updatedItem]);
    } else {
      setItems(items.map(item => item.id === updatedItem.id ? updatedItem : item));
    }
    setEditingItem(null);
    setIsAdding(false);
  };

  const startEditing = (item: ItineraryItem) => {
    setEditingItem(item);
    setIsAdding(false);
  };

  const startAdding = () => {
    const newItem: ItineraryItem = {
      id: uuidv4(),
      date: format(new Date(), 'yyyy-MM-dd'),
      time: '09:00',
      title: '',
      location: '',
      duration: '2h',
      transport: 'train',
      notes: ''
    };
    setEditingItem(newItem);
    setIsAdding(true);
  };

  const getHotelForDate = (date: string) => {
    const d = parseISO(date);
    const day = d.getDate();
    const month = d.getMonth() + 1;
    if (month === 4) {
      if (day >= 5 && day < 8) return "Comfort Hotel ERA Kyoto Toji";
      if (day >= 8 && day < 13) return "Hotel Hankyu Respire Osaka";
      if (day >= 13 && day <= 15) return "Inn Narita";
    }
    return null;
  };

  return (
    <div className="pb-24 pt-4 px-4 max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">行程规划 🇯🇵</h2>
        <div className="text-xs text-gray-500 bg-white px-3 py-1 rounded-full border border-gray-100 shadow-sm">
          4/4 - 15/4 (11天)
        </div>
      </div>
      
      {dates.map((date) => {
        const hotel = getHotelForDate(date);
        return (
          <div key={date} className="mb-12">
            <div className="sticky top-0 z-10 bg-gray-50/95 backdrop-blur-sm py-3 mb-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-black text-gray-900 flex items-center gap-2">
                  <span className="bg-indigo-600 text-white text-xs px-2 py-1 rounded-md uppercase tracking-wider">
                    {format(parseISO(date), 'MM/dd')}
                  </span>
                  {format(parseISO(date), 'EEEE')}
                </h3>
                {hotel && (
                  <div className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg border border-indigo-100 flex items-center gap-1">
                    <MapPin size={10} /> {hotel}
                  </div>
                )}
              </div>
            </div>

            <div className="relative border-l-2 border-indigo-100 ml-3 space-y-8">
              {groupedItems[date].map((item) => {
                const isAlert = item.date === '2026-04-13' && item.time === '06:30';
                return (
                  <motion.div 
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="relative pl-8"
                  >
                    {/* Timeline Dot */}
                    <div className={cn(
                      "absolute -left-[11px] top-1.5 h-5 w-5 rounded-full border-4 border-white shadow-md z-10",
                      isAlert ? "bg-red-500 animate-pulse" : "bg-indigo-500"
                    )} />
                    
                    <div 
                      onClick={() => startEditing(item)}
                      className={cn(
                        "bg-white rounded-3xl overflow-hidden shadow-sm border transition-all cursor-pointer group",
                        isAlert ? "border-red-200 bg-red-50" : "border-gray-100 hover:shadow-xl hover:-translate-y-1"
                      )}
                    >
                      {/* Photo Placeholder */}
                      <div className="h-32 bg-gray-100 relative overflow-hidden">
                        <img 
                          src={item.photo || `https://picsum.photos/seed/${item.id}/600/300`} 
                          alt={item.title}
                          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute top-3 left-3 bg-black/40 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1">
                          <Clock size={10} /> {item.time}
                        </div>
                      </div>

                      <div className="p-5">
                        <div className="flex justify-between items-start mb-3">
                          <h4 className="text-lg font-black text-gray-900 leading-tight flex-1 mr-4">{item.title}</h4>
                          <div className="flex gap-2">
                            <button 
                              onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                              className="text-gray-300 hover:text-red-500 transition-colors p-1"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          <div className="flex flex-wrap gap-2">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full">
                              <TransportIcon mode={item.transport} className="w-3 h-3" />
                              <span className="capitalize">{item.transport}</span>
                            </div>
                            {item.travelTime && (
                              <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                                <Map size={10} /> 预计车程: {item.travelTime}
                              </div>
                            )}
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                              <Hourglass size={10} /> 停留: {item.duration}
                            </div>
                          </div>

                          {item.flightInfo && (
                            <div className="flex items-center gap-2 text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full w-fit">
                              <Plane size={10} /> 航班: {item.flightInfo}
                            </div>
                          )}

                          <div className="flex flex-col gap-2">
                            <a 
                              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.location)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="flex items-center gap-2 text-xs text-gray-500 hover:text-indigo-600 transition-colors"
                            >
                              <MapPin size={14} className="text-gray-400" />
                              <span className="truncate font-medium">{item.location}</span>
                              <ExternalLink size={10} />
                            </a>
                            {item.link && (
                              <a 
                                href={item.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="flex items-center gap-2 text-xs text-indigo-500 hover:underline"
                              >
                                <LinkIcon size={14} />
                                <span className="truncate font-medium">官方网站 / 攻略链接</span>
                              </a>
                            )}
                          </div>

                          {item.notes && (
                            <div className="mt-4 text-xs text-gray-600 bg-gray-50 p-3 rounded-2xl border border-gray-100 leading-relaxed">
                              <span className="font-bold text-gray-400 block mb-1 uppercase tracking-tighter text-[9px]">备注 / Tips</span>
                              {item.notes}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        );
      })}
      
      <div className="fixed bottom-24 right-6 z-40">
        <button 
          onClick={startAdding}
          className="bg-indigo-600 text-white w-14 h-14 rounded-full shadow-2xl hover:bg-indigo-700 transition-all hover:scale-110 active:scale-90 flex items-center justify-center"
        >
          <Plus size={28} />
        </button>
      </div>

      <AnimatePresence>
        {editingItem && (
          <EditModal 
            item={editingItem} 
            onClose={() => setEditingItem(null)} 
            onSave={handleSave} 
            isAdding={isAdding}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function EditModal({ item, onClose, onSave, isAdding }: { item: ItineraryItem, onClose: () => void, onSave: (item: ItineraryItem) => void, isAdding: boolean }) {
  const [formData, setFormData] = useState<ItineraryItem>(item);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        className="relative w-full max-w-lg bg-white rounded-t-[2rem] sm:rounded-[2rem] shadow-2xl overflow-hidden"
      >
        <div className="p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-black text-gray-900">{isAdding ? '添加新行程' : '编辑行程'}</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <Plus size={24} className="rotate-45" />
            </button>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">日期</label>
                <input 
                  type="date" 
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">时间</label>
                <input 
                  type="time" 
                  value={formData.time}
                  onChange={(e) => setFormData({...formData, time: e.target.value})}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">活动名称</label>
              <input 
                type="text" 
                placeholder="例如: 伏见稻荷大社"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">地点</label>
              <input 
                type="text" 
                placeholder="详细地址或 Google Maps 关键词"
                value={formData.location}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">交通工具</label>
                <select 
                  value={formData.transport}
                  onChange={(e) => setFormData({...formData, transport: e.target.value as TransportMode})}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="train">电车 / JR</option>
                  <option value="shinkansen">新干线</option>
                  <option value="flight">飞机 / 航班</option>
                  <option value="bus">巴士</option>
                  <option value="walk">步行</option>
                  <option value="taxi">出租车 / 包车</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">停留时长</label>
                <input 
                  type="text" 
                  placeholder="例如: 2h"
                  value={formData.duration}
                  onChange={(e) => setFormData({...formData, duration: e.target.value})}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>

            {formData.transport === 'flight' && (
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">航班信息</label>
                <input 
                  type="text" 
                  placeholder="例如: MH70, Gate C12"
                  value={formData.flightInfo || ''}
                  onChange={(e) => setFormData({...formData, flightInfo: e.target.value})}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">预计车程 (Google Maps)</label>
              <input 
                type="text" 
                placeholder="例如: 30m"
                value={formData.travelTime || ''}
                onChange={(e) => setFormData({...formData, travelTime: e.target.value})}
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">备注 / Tips</label>
              <textarea 
                placeholder="有什么需要注意的？"
                value={formData.notes || ''}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none min-h-[80px]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">相关链接</label>
              <input 
                type="url" 
                placeholder="https://..."
                value={formData.link || ''}
                onChange={(e) => setFormData({...formData, link: e.target.value})}
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <button 
            onClick={() => onSave(formData)}
            className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg shadow-xl hover:bg-indigo-700 active:scale-[0.98] transition-all"
          >
            保存行程
          </button>
        </div>
      </motion.div>
    </div>
  );
}


