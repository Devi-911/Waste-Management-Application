import React, { useState } from 'react';
import { 
  X, AlertTriangle, MessageSquare, ClipboardList, CheckCircle2, 
  Clock, ShieldAlert, FileText, Send, Sparkles 
} from 'lucide-react';
import { SupportTicket, ResidentProfile, WardZone } from '../types';

interface TicketPanelProps {
  resident: ResidentProfile;
  ward: WardZone;
  tickets: SupportTicket[];
  onSubmitTicket: (category: 'missed' | 'irregular' | 'spillage' | 'misconduct' | 'other', description: string) => void;
  onClose: () => void;
}

export default function TicketPanel({
  resident,
  ward,
  tickets,
  onSubmitTicket,
  onClose,
}: TicketPanelProps) {
  const [category, setCategory] = useState<'missed' | 'irregular' | 'spillage' | 'misconduct' | 'other'>('missed');
  const [description, setDescription] = useState('');
  const [success, setSuccess] = useState(false);
  const [generatedId, setGeneratedId] = useState('');

  const residentTickets = tickets.filter(t => t.bbmpId === resident.bbmpId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    // Simulate backend submission id creation
    const tktId = `TKT-${Math.floor(1000 + Math.random() * 9000)}`;
    setGeneratedId(tktId);
    onSubmitTicket(category, description);
    
    setSuccess(true);
    setDescription('');
    
    // Auto clear success view after 4 seconds
    setTimeout(() => {
      setSuccess(false);
    }, 4000);
  };

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'missed': return '🗑️ Van Missed My House';
      case 'irregular': return '⏰ Irregular Timings / Pattern Change';
      case 'spillage': return '🧹 Spillage of Waste on Road';
      case 'misconduct': return '🗣️ Operator Misbehaviour';
      default: return '❓ Other / General Feedback';
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in" id="ticket-modal">
      <div className="bg-white rounded border border-slate-300 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Title and Close */}
        <div className="flex items-center justify-between border-b border-slate-200 p-4 bg-emerald-700 text-white shadow">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4.5 h-4.5 text-white" />
            <h3 className="text-sm font-bold uppercase tracking-wider">
              BBMP Sahaya Escalation Desk
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded flex items-center justify-center hover:bg-emerald-600 text-white cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Modal Shell Body */}
        <div className="p-5 overflow-y-auto flex flex-col gap-5">
          {/* Identity verification footer card */}
          <div className="bg-slate-50 border border-slate-200 rounded p-3 text-xs flex items-center justify-between gap-4">
            <div>
              <span className="text-slate-400 font-bold uppercase tracking-wide text-[9px]">Resident Submitting:</span>
              <p className="font-bold text-slate-800 mt-0.5">{resident.name} ({resident.bbmpId})</p>
            </div>
            <div className="text-right">
              <span className="text-slate-400 font-bold uppercase tracking-wide text-[9px]">Service Area:</span>
              <p className="font-bold text-emerald-800 mt-0.5">{ward.name} ({ward.id})</p>
            </div>
          </div>

          {success && (
            <div className="bg-emerald-50 border border-emerald-200 rounded p-4 flex items-start gap-3 animate-fade-in">
              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-emerald-900 text-xs uppercase tracking-wide">Escalation Submitted Successfully</h4>
                <p className="text-xs text-emerald-800 mt-1 leading-normal">
                  Your ticket was registered under reference <strong className="font-mono text-emerald-950 bg-emerald-100 px-1.5 py-0.5 rounded border border-emerald-200 font-black">{generatedId}</strong>. It has been routed to supervisor <strong>{ward.supervisorName}</strong> for immediate sector checking.
                </p>
              </div>
            </div>
          )}

          {/* Issue Submission Box */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5 border-b border-slate-200 pb-2">
              <FileText className="w-4 h-4 text-emerald-700" />
              File a New Complaint Ticket
            </h4>
            
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Category of Incident</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { id: 'missed', lbl: '🗑️ Missed Collection' },
                  { id: 'irregular', lbl: '⏰ Irregular Timing / Pattern' },
                  { id: 'spillage', lbl: '🧹 Garbage Spill on Road' },
                  { id: 'misconduct', lbl: '🗣️ Operator Misconduct' },
                  { id: 'other', lbl: '❓ Other Incidents' }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCategory(item.id as any)}
                    className={`text-xs text-left px-3 py-2.5 rounded border font-bold transition-all cursor-pointer ${
                      category === item.id
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-900 shadow-xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {item.lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="comp-desc" className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Incident Details &amp; Landmark</label>
              <textarea
                id="comp-desc"
                rows={3}
                required
                placeholder="Give exact details (e.g., 'Van did not take the 2nd cross pocket at all', or 'wet waste was left spilling outside Shanthi compound door')"
                className="w-full text-xs p-3 border border-slate-300 rounded focus:border-emerald-600 focus:outline-hidden bg-slate-50/50"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={!description.trim()}
              className="w-full bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white font-bold text-xs py-3 rounded transition-colors cursor-pointer flex items-center justify-center gap-1.5 uppercase tracking-wider"
            >
              <Send className="w-3.5 h-3.5" />
              Submit Live Escalation
            </button>
          </form>

          {/* Ticket history log list */}
          <div className="border-t border-slate-200 pt-4 flex flex-col gap-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <ClipboardList className="w-4 h-4 text-emerald-700" />
              Escalation History &amp; Status ({residentTickets.length})
            </h4>

            {residentTickets.length === 0 ? (
              <p className="text-xs text-slate-400 border border-dashed border-slate-200 rounded p-6 text-center font-bold">
                No active service issues raised for this ward grid.
              </p>
            ) : (
              <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
                {residentTickets.map((t) => (
                  <div key={t.id} className="border border-slate-200 rounded p-3 bg-slate-50/50 flex flex-col gap-2 text-xs">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900">{t.id}</span>
                        <span className="text-[10px] bg-white border border-slate-200 text-slate-600 rounded px-2 py-0.5 font-bold uppercase tracking-wide">
                          {getCategoryLabel(t.category)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold">
                        <span className="text-slate-400">{t.date}</span>
                        <span className={`px-2 py-0.5 rounded border font-bold uppercase tracking-wider ${
                          t.status === 'resolved'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : t.status === 'investigating'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                        }`}>
                          {t.status}
                        </span>
                      </div>
                    </div>
                    
                    <p className="text-slate-600 leading-relaxed font-sans font-semibold">{t.description}</p>
                    
                    {t.feedback && (
                      <div className="bg-white border border-slate-200 rounded p-2.5 mt-1 text-[11px] text-slate-500 font-semibold">
                        <span className="font-extrabold text-slate-800 flex items-center gap-1 mb-0.5 uppercase text-[9px] tracking-wide">
                          Supervisor Action:
                        </span>
                        {t.feedback}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
