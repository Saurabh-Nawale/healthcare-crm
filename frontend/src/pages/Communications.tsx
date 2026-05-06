import React, { useState, useEffect, useRef } from 'react';
import { Search, Plus, Send, MoreVertical, Phone, Video, Paperclip, Image as ImageIcon, CheckCheck, X } from 'lucide-react';

const conversations = [
  { id: 1, patient: 'Sarah Jenkins', lastMessage: 'Thank you, I will take the medication as prescribed.', time: '10:42 AM', unread: 0, avatar: 'https://i.pravatar.cc/150?u=sarah' },
  { id: 2, patient: 'Michael Chen', lastMessage: 'Can we reschedule my appointment for next Tuesday?', time: 'Yesterday', unread: 2, avatar: 'https://i.pravatar.cc/150?u=michael' },
  { id: 3, patient: 'Emily Davis', lastMessage: 'Your test results are ready. Please log in to view them.', time: 'Monday', unread: 0, avatar: 'https://i.pravatar.cc/150?u=emily' },
  { id: 4, patient: 'Robert Wilson', lastMessage: 'Hello Dr. Smith, my blood pressure is normal today.', time: 'Last Week', unread: 0, avatar: 'https://i.pravatar.cc/150?u=robert' },
];

const initialMessages: Record<number, any[]> = {
  1: [
    { id: 1, sender: 'doctor', text: 'Hi Sarah, following up on your recent checkup. How are you feeling?', time: '10:00 AM' },
    { id: 2, sender: 'patient', text: 'I am feeling much better! The new medication is helping.', time: '10:15 AM' },
    { id: 3, sender: 'doctor', text: 'That is great to hear. Make sure to complete the entire course.', time: '10:30 AM' },
    { id: 4, sender: 'patient', text: 'Thank you, I will take the medication as prescribed.', time: '10:42 AM' },
  ],
  2: [
    { id: 1, sender: 'patient', text: 'Can we reschedule my appointment for next Tuesday?', time: 'Yesterday' }
  ],
  3: [
    { id: 1, sender: 'doctor', text: 'Your test results are ready. Please log in to view them.', time: 'Monday' }
  ],
  4: [
    { id: 1, sender: 'patient', text: 'Hello Dr. Smith, my blood pressure is normal today.', time: 'Last Week' }
  ]
};

const automaticResponses = [
  "Thank you doctor, I'll keep that in mind.", 
  "Sounds good, I appreciate the quick response.", 
  "Okay, I will meticulously follow those instructions.", 
  "Thanks for letting me know! Is there anything else?", 
  "Got it, have a great day Dr.",
  "I was slightly worried, but this is incredibly reassuring.",
  "Understood. Should I book another appointment for next month?"
];

export default function Communications() {
  const [convs, setConvs] = useState(conversations);
  const [activeChat, setActiveChat] = useState(convs[0]);
  const [messageText, setMessageText] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newPatient, setNewPatient] = useState('');
  const [newInitialMessage, setNewInitialMessage] = useState('');
  
  const [chatHistoryMap, setChatHistoryMap] = useState(initialMessages);

  const activeMessages = chatHistoryMap[activeChat.id] || [];

  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatHistoryMap, activeChat.id]);

  // Make sure active chat unread badge is cleared if they are looking at it
  useEffect(() => {
    setConvs(prev => prev.map(c => c.id === activeChat.id ? { ...c, unread: 0 } : c));
  }, [chatHistoryMap, activeChat.id]);

  const handleSelectChat = (c: any) => {
    const updatedC = { ...c, unread: 0 };
    setActiveChat(updatedC);
    setConvs(convs.map(conv => conv.id === c.id ? updatedC : conv));
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    
    const timeStr = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    const newMsg = {
      id: Date.now(),
      sender: 'doctor',
      text: messageText,
      time: timeStr
    };
    
    setChatHistoryMap(prev => ({...prev, [activeChat.id]: [...(prev[activeChat.id] || []), newMsg]}));
    
    const updatedChat = { ...activeChat, lastMessage: messageText, time: timeStr, unread: 0 };
    setActiveChat(updatedChat);
    setConvs(prev => prev.map(c => (c.id === activeChat.id ? updatedChat : c)));

    setMessageText('');

    // AI generated automatic response
    const currentChatId = activeChat.id;
    setTimeout(() => {
      const replyText = automaticResponses[Math.floor(Math.random() * automaticResponses.length)];
      const replyTime = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
      const replyMsg = {
        id: Date.now() + 1, // +1 ensures unique ID
        sender: 'patient',
        text: replyText,
        time: replyTime
      };

      setChatHistoryMap(prev => ({...prev, [currentChatId]: [...(prev[currentChatId] || []), replyMsg]}));
      
      setConvs(prevConvs => prevConvs.map(c => (
        c.id === currentChatId ? { ...c, lastMessage: replyText, time: replyTime, unread: c.id === activeChat.id ? 0 : c.unread + 1 } : c
      )));
    }, 1500); // 1.5 second simulated "typing" delay
  };

  const handleCreateChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatient.trim() || !newInitialMessage.trim()) return;

    const timeStr = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    
    const newConvId = Date.now();
    const newConv = {
      id: newConvId,
      patient: newPatient,
      lastMessage: newInitialMessage,
      time: timeStr,
      unread: 0,
      avatar: `https://i.pravatar.cc/150?u=${newPatient.replace(/\s+/g, '')}`
    };

    const newMsg = {
      id: Date.now() + 1,
      sender: 'doctor',
      text: newInitialMessage,
      time: timeStr
    };

    setChatHistoryMap(prev => ({...prev, [newConvId]: [newMsg]}));
    setConvs(prev => [newConv, ...prev]);
    setActiveChat(newConv);
    
    setIsModalOpen(false);
    setNewPatient('');
    setNewInitialMessage('');
  };

  return (
    <div className="space-y-6 animate-fade-in-up pb-10 flex flex-col" style={{ height: 'calc(100vh - 120px)' }}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Communications</h1>
          <p className="text-sm text-slate-500 mt-1">Patient outreach, secure messaging, and telehealth.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-600/30 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2 font-medium"
        >
          <Plus className="w-4 h-4" />
          New Message
        </button>
      </div>

      <div className="flex-1 bg-white rounded-3xl shadow-sm border border-slate-100 flex overflow-hidden">
        
        {/* Left pane: Inbox List */}
        <div className="w-full md:w-80 lg:w-[400px] border-r border-slate-100 flex flex-col bg-slate-50/50 shrink-0">
          <div className="p-5 border-b border-slate-100 bg-white">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Search conversations..." 
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {convs.map((conv) => (
              <div 
                key={conv.id} 
                onClick={() => handleSelectChat(conv)}
                className={`flex items-start gap-4 p-4 rounded-2xl cursor-pointer transition-colors
                  ${activeChat.id === conv.id ? 'bg-white shadow-sm border border-slate-200' : 'hover:bg-slate-100 border border-transparent'}
                `}
              >
                <div className="relative">
                  <img src={conv.avatar} alt={conv.patient} className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm" />
                  {conv.unread > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-indigo-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-slate-50">{conv.unread}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-[15px] text-slate-900 truncate">{conv.patient}</span>
                    <span className={`text-[11px] font-semibold ${conv.unread > 0 ? 'text-indigo-600' : 'text-slate-400'}`}>{conv.time}</span>
                  </div>
                  <p className={`text-[13px] truncate ${conv.unread > 0 ? 'text-slate-700 font-bold' : 'text-slate-500 font-medium'}`}>
                    {conv.lastMessage}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right pane: Active Chat Session */}
        <div className="hidden md:flex flex-col flex-1 bg-white relative">
          {/* Chat Header */}
          <div className="px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-white/80 backdrop-blur-sm z-10">
            <div className="flex items-center gap-4">
              <img src={activeChat.avatar} alt={activeChat.patient} className="w-12 h-12 rounded-full border-2 border-white shadow-sm object-cover" />
              <div>
                <h3 className="font-bold text-lg text-slate-900 leading-none">{activeChat.patient}</h3>
                <span className="text-[12px] font-bold text-emerald-500 mt-1 flex items-center gap-1.5 uppercase tracking-wide">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 block shadow-sm shadow-emerald-500/50 animate-pulse" />
                  Online
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                <Phone className="w-5 h-5" />
              </button>
              <button className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                <Video className="w-5 h-5" />
              </button>
              <div className="w-px h-6 bg-slate-200 mx-1" />
              <button className="p-2.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-all">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-slate-50/50" ref={chatContainerRef}>
            <div className="text-center mb-6">
              <span className="bg-slate-200/60 px-4 py-1.5 rounded-full text-[11px] font-bold text-slate-500 tracking-wider uppercase shadow-sm">Today</span>
            </div>
            
            {activeMessages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'doctor' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[70%] ${msg.sender === 'doctor' ? 'items-end' : 'items-start'} flex flex-col`}>
                  <div className={`px-6 py-4 rounded-3xl ${msg.sender === 'doctor' ? 'bg-indigo-600 text-white rounded-tr-sm shadow-lg shadow-indigo-600/20' : 'bg-white border border-slate-200 text-slate-800 rounded-tl-sm shadow-sm'}`}>
                    <p className="text-[15px] leading-relaxed font-medium">{msg.text}</p>
                  </div>
                  <div className="flex items-center gap-1.5 mt-2 px-2">
                    <span className="text-[11px] font-bold text-slate-400">{msg.time}</span>
                    {msg.sender === 'doctor' && <CheckCheck className="w-4 h-4 text-indigo-400" />}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Message Input Bottom */}
          <div className="p-5 border-t border-slate-100 bg-white">
            <form onSubmit={handleSend} className="flex gap-3 items-center bg-slate-50 p-2 rounded-2xl border border-slate-200 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100 transition-all shadow-inner">
              <button type="button" className="p-2 text-slate-400 hover:text-indigo-600 bg-white shadow-sm border border-slate-100 hover:border-indigo-200 rounded-xl transition-all">
                <Paperclip className="w-5 h-5" />
              </button>
              <button type="button" className="p-2 text-slate-400 hover:text-indigo-600 bg-white shadow-sm border border-slate-100 hover:border-indigo-200 rounded-xl transition-all">
                <ImageIcon className="w-5 h-5" />
              </button>
              <input 
                type="text" 
                placeholder="Type your secure message..." 
                className="flex-1 px-3 py-2 bg-transparent text-sm font-medium text-slate-700 outline-none"
                value={messageText}
                onChange={e => setMessageText(e.target.value)}
              />
              <button 
                type="submit"
                disabled={!messageText.trim()}
                className="p-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-all shadow-md shadow-indigo-600/30 font-medium px-6"
              >
                Send
              </button>
            </form>
          </div>
        </div>
        
      </div>

      {/* New Message Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in-up">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl relative">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:bg-slate-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-bold text-slate-900 mb-6">New Conversation</h2>
            <form onSubmit={handleCreateChat} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Recipient Patient</label>
                <input 
                  required
                  type="text" 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  value={newPatient}
                  onChange={e => setNewPatient(e.target.value)}
                  placeholder="Search or enter patient name..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Initial Message</label>
                <textarea 
                  required
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all min-h-[100px]"
                  value={newInitialMessage}
                  onChange={e => setNewInitialMessage(e.target.value)}
                  placeholder="Type your message securely..."
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-indigo-600/20 transition-all mt-4 flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4 ml-0.5" /> Start Conversation
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
