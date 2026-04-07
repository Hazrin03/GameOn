'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { sendMessage } from '@/app/(protected)/lobbies/actions';
import { Avatar } from '@/components/ui/Avatar';
import { Send } from 'lucide-react';

interface Message {
  id: string;
  user_id: string | null;
  content: string;
  created_at: string;
  user?: {
    username: string;
    avatar_url: string | null;
  };
}

interface UserProfile {
  username: string;
  avatar_url: string | null;
}

export function LobbyChat({ lobbyId }: { lobbyId: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [mounted, setMounted] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const supabase = React.useMemo(() => createClient(), []);

  useEffect(() => {
    setMounted(true);
    supabase.auth.getUser().then(async ({ data }) => {
        if(data.user) {
            setCurrentUser(data.user.id);
            const { data: profile } = await supabase
                .from('users')
                .select('username, avatar_url')
                .eq('id', data.user.id)
                .single();
            if (profile) setUserProfile(profile);
        }
    });

    // Fetch initial history
    const fetchHistory = async () => {
      const { data } = await supabase
        .from('lobby_messages')
        .select('*, user:users(username, avatar_url)')
        .eq('lobby_id', lobbyId)
        .order('created_at', { ascending: true });
      
      if (data) {
          // @ts-ignore
          setMessages(data);
      }
    };

    fetchHistory();

    // Subscribe to realtime
    const channel = supabase
      .channel(`lobby_chat:${lobbyId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'lobby_messages',
          filter: `lobby_id=eq.${lobbyId}`,
        },
        async (payload) => {
           const { new: newMsg } = payload;
           
           // Ignore our own messages to avoid duplicates with optimistic UI
           // We need to check against the current user ref or state
           // Since we can't easily access the latest 'currentUser' state in this closure without ref,
           // we'll fetch the session or check if we can access it.
           // However, simple check: if we just sent it, we have it.
           // Better: check if message ID already exists (unlikely if optimistic has temp ID).
           // Best: check user_id. We can trust payload.user_id.
           
           // We need to get the current user ID properly.
           const { data: { user } } = await supabase.auth.getUser();
           if (user && newMsg.user_id === user.id) {
               return; 
           }

           console.log('New message received:', payload);
           
           let userDetails = { username: 'Unknown', avatar_url: null };
           
           if (newMsg.user_id) {
               const { data, error } = await supabase.from('users').select('username, avatar_url').eq('id', newMsg.user_id).single();
               if (data) {
                 userDetails = data;
               } else {
                 console.error('Failed to fetch user for message:', error);
               }
           }

           const messageWithUser = {
               ...newMsg,
               user: userDetails
           } as Message;

           setMessages((prev) => [...prev, messageWithUser]);
        }
      )
      .subscribe((status) => {
        console.log(`LobbyChat subscription status: ${status}`);
        if (status === 'CHANNEL_ERROR') {
             console.error('Realtime subscription failed. Check if Realtime is enabled for lobby_messages table in Supabase.');
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [lobbyId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !currentUser) return;

    const content = newMessage;
    setNewMessage(''); // Clear input

    // 1. Optimistic Update
    const optimisticId = crypto.randomUUID();
    const optimisticMessage: Message = {
        id: optimisticId,
        user_id: currentUser,
        content: content,
        created_at: new Date().toISOString(),
        user: {
            username: userProfile?.username || 'Me',
            avatar_url: userProfile?.avatar_url || null
        }
    };

    setMessages((prev) => [...prev, optimisticMessage]);

    // 2. Server Action
    const result = await sendMessage(lobbyId, content);
    
    if (result?.error) {
        console.error("Failed to send:", result.error);
        setMessages((prev) => prev.filter(m => m.id !== optimisticId));
        // Could show toast here
    } else if (result.data) {
        // Replace optimistic message with real one
        setMessages((prev) => prev.map(m => m.id === optimisticId ? { ...result.data, user: optimisticMessage.user } : m));
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
      <div className="p-4 border-b border-gray-700 bg-gray-900/50">
        <h2 className="font-semibold text-white">Lobby Chat</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
            <div className="text-center text-gray-500 text-sm mt-10">No messages yet. Say hi!</div>
        )}
        
        {messages.map((msg) => {
          const isSystem = !msg.user_id;
          const isMe = msg.user_id === currentUser;

          if (isSystem) {
            return (
              <div key={msg.id} className="flex justify-center my-2">
                <span className="text-xs text-gray-500 bg-gray-700/50 px-2 py-1 rounded-full">
                  {msg.content}
                </span>
              </div>
            );
          }

          return (
            <div key={msg.id} className={`flex gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}>
              {!isMe && (
                 <Avatar size={32} src={msg.user?.avatar_url ?? null} alt={msg.user?.username || 'User'} />
              )}
              
              <div className={`max-w-[80%] rounded-lg p-3 text-sm ${
                  isMe 
                  ? 'bg-primary-600 text-white rounded-tr-none' 
                  : 'bg-gray-700 text-gray-200 rounded-tl-none'
              }`}>
                {!isMe && <p className="text-xs text-gray-400 mb-1">{msg.user?.username}</p>}
                <p>{msg.content}</p>
                <p className="text-[10px] opacity-50 text-right mt-1">
                    {mounted ? new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '...'}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="p-4 bg-gray-900/50 border-t border-gray-700 flex gap-2">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 bg-gray-700 border-none rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:outline-none"
        />
        <button 
            type="submit" 
            disabled={!newMessage.trim()}
            className="p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Send size={20} />
        </button>
      </form>
    </div>
  );
}