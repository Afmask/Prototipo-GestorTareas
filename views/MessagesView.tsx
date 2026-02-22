import React, { useState } from 'react';
import { AppState, Message, User } from '../types';
import * as Lucide from 'lucide-react';

interface MessagesViewProps {
  state: AppState;
  onSendMessage: (msg: Message) => void;
  t: (key: any) => string;
}

const MessagesView: React.FC<MessagesViewProps> = ({ state, onSendMessage, t }) => {
  const { currentUser, users, messages } = state;
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');

  const chatUsers = users.filter(u => u.id !== currentUser?.id);
  const selectedUser = users.find(u => u.id === selectedUserId);

  const activeMessages = messages.filter(m => 
    (m.senderId === currentUser?.id && m.receiverId === selectedUserId) ||
    (m.senderId === selectedUserId && m.receiverId === currentUser?.id)
  ).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUserId || !currentUser) return;

    const msg: Message = {
      id: 'msg' + Date.now(),
      senderId: currentUser.id,
      receiverId: selectedUserId,
      content: newMessage,
      timestamp: new Date().toISOString(),
      read: false
    };

    onSendMessage(msg);
    setNewMessage('');
  };

  return (
    <div className="h-[calc(100vh-180px)] bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden flex">
      {/* Sidebar: Users List */}
      <div className="w-80 border-r border-slate-100 dark:border-slate-800 flex flex-col">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">{t('messages')}</h3>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {chatUsers.map(user => {
            const lastMsg = messages.filter(m => 
              (m.senderId === currentUser?.id && m.receiverId === user.id) ||
              (m.senderId === user.id && m.receiverId === currentUser?.id)
            ).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];

            return (
              <button
                key={user.id}
                onClick={() => setSelectedUserId(user.id)}
                className={`w-full p-4 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-b border-slate-50 dark:border-slate-800/50 ${selectedUserId === user.id ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}
              >
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-black text-slate-500 text-xs">
                  {user.name.charAt(0)}
                </div>
                <div className="flex-1 text-left truncate">
                  <p className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight">{user.name}</p>
                  <p className="text-[10px] text-slate-500 truncate">{lastMsg?.content || 'Sin mensajes'}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-slate-50/30 dark:bg-slate-950/20">
        {selectedUserId ? (
          <>
            {/* Chat Header */}
            <div className="p-4 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex items-center gap-4">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-black text-[10px]">
                {selectedUser?.name.charAt(0)}
              </div>
              <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">{selectedUser?.name}</h4>
            </div>

            {/* Messages List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
              {activeMessages.map(msg => {
                const isMe = msg.senderId === currentUser?.id;
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] p-4 rounded-2xl text-xs font-bold leading-relaxed shadow-sm ${
                      isMe 
                        ? 'bg-blue-600 text-white rounded-tr-none' 
                        : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-tl-none'
                    }`}>
                      {msg.content}
                      <p className={`text-[8px] mt-2 opacity-60 text-right ${isMe ? 'text-white' : 'text-slate-400'}`}>
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                );
              })}
              {activeMessages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-50">
                  <Lucide.MessageSquare size={48} className="mb-4" />
                  <p className="text-[10px] font-black uppercase tracking-widest">{t('noMessages')}</p>
                </div>
              )}
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} className="p-6 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
              <div className="flex gap-4">
                <input
                  type="text"
                  placeholder={t('typeMessage')}
                  className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-6 py-3 text-xs font-bold outline-none focus:ring-4 focus:ring-blue-100 transition-all"
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                />
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-2xl transition-all shadow-lg shadow-blue-100"
                >
                  <Lucide.Send size={20} />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 opacity-50">
            <Lucide.Users size={64} className="mb-4" />
            <p className="text-[10px] font-black uppercase tracking-widest">{t('selectUser')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessagesView;
