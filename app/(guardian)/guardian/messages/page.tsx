"use client";
import { useState, useEffect, useRef } from "react";
import { 
  Search, 
  Send, 
  MoreVertical, 
  Phone, 
  Info, 
  ChevronLeft,
  User,
  ShieldCheck,
  MessageSquare,
  Clock,
  CheckCheck,
  Check,
  CalendarDays,
  Smartphone,
  ExternalLink,
  ShieldPlus,
  Activity,
  UserPlus
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppStore } from "@/store/useAppStore";
import { getPusherClient } from "@/lib/pusher";
import { format, formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

type Conversation = {
  userId: string;
  name: string;
  avatarUrl: string | null;
  role: string;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
};

type Message = {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  isRead: boolean;
  createdAt: string;
};

export default function MessagesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPartnerId = searchParams.get("with");
  
  const { currentUser } = useAppStore();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedPartner, setSelectedPartner] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [search, setSearch] = useState("");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const pusherRef = useRef<any>(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (initialPartnerId && conversations.length > 0) {
      const p = conversations.find(c => c.userId === initialPartnerId);
      if (p) setSelectedPartner(p);
    }
  }, [initialPartnerId, conversations]);

  useEffect(() => {
    if (selectedPartner) {
      fetchMessages(selectedPartner.userId);
      setupPusher(selectedPartner.userId);
    }
    return () => {
      if (pusherRef.current) {
        pusherRef.current.unsubscribe();
      }
    };
  }, [selectedPartner]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const fetchConversations = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/messages/conversations");
      if (res.ok) setConversations(await res.json());
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (userId: string) => {
    try {
      const res = await fetch(`/api/messages?withUserId=${userId}`);
      if (res.ok) setMessages(await res.json());
    } catch (e) {}
  };

  const setupPusher = (partnerId: string) => {
    if (!currentUser?.id) return;
    const sortedIds = [currentUser.id, partnerId].sort().join("-");
    const channelName = `private-chat-${sortedIds}`;
    
    const pusher = getPusherClient();
    const channel = pusher.subscribe(channelName);
    
    channel.bind("new-message", (data: Message) => {
      setMessages(prev => [...prev, data]);
    });
    
    pusherRef.current = channel;
  };

  const sendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || !selectedPartner || sending) return;

    setSending(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        body: JSON.stringify({ receiverId: selectedPartner.userId, content: input }),
      });
      if (res.ok) {
        setInput("");
      }
    } finally {
      setSending(false);
    }
  };

  const filteredConversations = conversations.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading && conversations.length === 0) {
    return (
      <div className="flex h-[calc(100vh-140px)] gap-8 p-10 pt-4">
        <Skeleton className="w-96 rounded-[4rem] shadow-sm" />
        <Skeleton className="flex-1 rounded-[4rem] shadow-sm" />
      </div>
    );
  }

  // Handle global messaging empty state
  if (conversations.length === 0) {
     return (
        <div className="flex flex-col items-center justify-center h-[calc(100vh-140px)] p-10 text-center animate-in fade-in duration-1000">
           <Card className="max-w-xl p-20 rounded-[5rem] border border-slate-100 bg-white shadow-3xl shadow-slate-200/40 relative overflow-hidden group border-dashed">
              <div className="absolute top-0 right-0 p-40 opacity-[0.01] pointer-events-none group-hover:scale-[2] transition-transform duration-[3000ms]"><MessageSquare className="w-64 h-64" /></div>
              <div className="bg-blue-50 p-12 rounded-[4rem] mb-10 shadow-inner relative group-hover:scale-110 transition-transform">
                 <div className="absolute inset-0 bg-blue-400/10 rounded-[4rem] blur-3xl animate-pulse" />
                 <MessageSquare className="w-20 h-20 text-blue-600 relative z-10" />
              </div>
              <h2 className="text-4xl font-black text-slate-900 mb-4 tracking-tighter uppercase leading-none">No Conversations Inbound</h2>
              <p className="text-slate-400 font-bold text-sm max-w-sm mb-12 uppercase tracking-widest italic leading-relaxed">
                 Coordinate messaging channels are currently inactive. Initiate a signal by messaging a caregiver from their regional profile.
              </p>
              <Link href="/guardian/recipients" className="contents">
                <Button className="bg-slate-900 hover:bg-black h-16 px-12 rounded-3xl font-black text-xl text-white shadow-2xl shadow-slate-900/30 transition-all active:scale-95 group">
                  Browse Care Team <UserPlus className="w-6 h-6 ml-3 group-hover:translate-x-2 transition-transform" />
                </Button>
              </Link>
           </Card>
        </div>
     );
  }

  return (
    <div className="flex h-[calc(100vh-140px)] gap-10 animate-in fade-in slide-in-from-bottom-8 duration-1000 p-10 pt-4">
      
      {/* 1. Sidebar Panel */}
      <Card className="w-[450px] rounded-[4.5rem] border-slate-100 bg-white shadow-3xl shadow-slate-200/20 flex flex-col overflow-hidden relative group">
         <div className="absolute top-0 right-0 p-12 opacity-[0.02] -rotate-12 pointer-events-none group-hover:rotate-0 transition-transform"><ShieldCheck className="w-24 h-24" /></div>
         
         <div className="p-10 border-b border-slate-50 space-y-8 relative z-10">
            <div>
               <h3 className="text-3xl font-black text-slate-900 tracking-tighter leading-none mb-2 uppercase">Coordination</h3>
               <p className="text-[12px] font-black text-slate-400 uppercase tracking-widest italic pl-1 flex items-center gap-2"><Activity className="w-4 h-4 text-emerald-500" /> Secure Regional Signal</p>
            </div>
            
            <div className="relative">
              <Search className="absolute left-8 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
              <Input 
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Synchronize with responders..." 
                className="h-20 rounded-[2.25rem] bg-slate-50 border-none pl-16 pr-8 font-black text-slate-900 placeholder:text-slate-300 focus-visible:ring-blue-500 shadow-inner uppercase tracking-tighter italic"
              />
            </div>
         </div>

         <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {filteredConversations.map((conv) => (
                <div 
                  key={conv.userId}
                  onClick={() => setSelectedPartner(conv)}
                  className={cn(
                    "flex items-center gap-6 p-8 rounded-[3rem] cursor-pointer transition-all duration-500 group relative select-none",
                    selectedPartner?.userId === conv.userId 
                      ? "bg-slate-900 text-white shadow-[0_40px_100px_-20px_rgba(15,23,42,0.3)] scale-[0.98] z-20 border border-white/5" 
                      : "hover:bg-slate-50 border border-transparent shadow-sm"
                  )}
                >
                  <div className="relative">
                    <Avatar className={cn("w-16 h-16 ring-8 transition-all duration-500", selectedPartner?.userId === conv.userId ? "ring-white/10" : "ring-white group-hover:ring-slate-100 shadow-xl")}>
                      <AvatarImage src={conv.avatarUrl || ""} />
                      <AvatarFallback className="bg-slate-100 text-slate-500 font-black text-2xl">{conv.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    {conv.unreadCount > 0 && (
                      <Badge className="absolute -top-1 -right-1 bg-rose-500 text-white w-8 h-8 flex items-center justify-center p-0 rounded-full border-4 border-white text-[11px] font-black shadow-2xl">
                        {conv.unreadCount}
                      </Badge>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex justify-between items-start">
                      <h4 className={cn("font-black text-lg uppercase truncate tracking-tighter leading-none", 
                        selectedPartner?.userId === conv.userId ? "text-white" : "text-slate-900")}>
                        {conv.name}
                      </h4>
                      <span className={cn("text-[9px] font-black tabular-nums translate-y-1.5 whitespace-nowrap uppercase tracking-widest", 
                        selectedPartner?.userId === conv.userId ? "text-slate-500 italic" : "text-slate-300 italic")}>
                        {formatDistanceToNow(new Date(conv.lastMessageAt), { addSuffix: false })}
                      </span>
                    </div>
                    <p className={cn("text-[12px] font-bold italic truncate tracking-tight uppercase leading-none opacity-60", 
                      selectedPartner?.userId === conv.userId ? "text-blue-100" : "text-slate-400")}>
                      {conv.lastMessage}
                    </p>
                  </div>
                </div>
              ))}
            </div>
         </ScrollArea>
      </Card>

      {/* 2. Chat Panel */}
      {selectedPartner ? (
        <Card className="flex-1 rounded-[5rem] border-slate-100 bg-white shadow-4xl shadow-slate-200/40 flex flex-col overflow-hidden relative group">
           <div className="absolute top-0 right-0 p-24 opacity-[0.015] pointer-events-none group-hover:scale-125 transition-transform duration-[4000ms]"><Activity className="w-64 h-64" /></div>
           
           {/* Top Bar */}
           <div className="px-12 py-10 border-b border-slate-50 flex items-center justify-between bg-white/80 backdrop-blur-xl relative z-10 ring-1 ring-slate-100 shadow-sm">
              <div className="flex items-center gap-10">
                 <Avatar className="w-20 h-20 ring-8 ring-slate-50 shadow-2xl border-4 border-white group-hover:scale-105 transition-transform duration-700">
                    <AvatarImage src={selectedPartner.avatarUrl || ""} />
                    <AvatarFallback className="bg-blue-600 text-white font-black text-3xl">{selectedPartner.name.charAt(0)}</AvatarFallback>
                 </Avatar>
                 <div className="space-y-3">
                    <h3 className="text-3xl font-black text-slate-900 leading-none uppercase mb-2 tracking-tighter leading-none">{selectedPartner.name}</h3>
                    <div className="flex items-center gap-4">
                       <Badge className="bg-emerald-100 text-emerald-600 border-none font-black text-[10px] uppercase tracking-[0.2em] px-4 h-6 shadow-inner py-4">
                          {selectedPartner.role} HUB
                       </Badge>
                       <span className="text-[11px] text-slate-400 font-black flex items-center gap-2 uppercase tracking-widest italic opacity-70">
                          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-xl" /> Regional Registry Active
                       </span>
                    </div>
                 </div>
              </div>
              <div className="flex gap-5">
                 <Button variant="ghost" size="icon" className="h-16 w-16 rounded-[1.75rem] bg-slate-50 text-slate-400 hover:text-blue-600 transition-all hover:shadow-2xl hover:shadow-blue-200/20 active:scale-95 group/icon">
                    <Phone className="w-6 h-6 group-hover/icon:rotate-12 transition-transform" />
                 </Button>
                 <Button variant="ghost" size="icon" className="h-16 w-16 rounded-[1.75rem] bg-slate-50 text-slate-400 hover:text-blue-600 transition-all hover:shadow-2xl hover:shadow-blue-200/20 active:scale-95 group/icon">
                    <Info className="w-6 h-6 group-hover/icon:scale-110 transition-transform" />
                 </Button>
                 <Button variant="ghost" size="icon" className="h-16 w-16 rounded-[1.75rem] bg-slate-50 text-slate-400 hover:text-blue-600 transition-all hover:shadow-2xl hover:shadow-blue-200/20 active:scale-95 group/icon">
                    <MoreVertical className="w-6 h-6 group-hover/icon:rotate-90 transition-transform" />
                 </Button>
              </div>
           </div>

           {/* Messages Registry */}
           <ScrollArea className="flex-1 p-12 bg-[#F9FAFB]/50">
              <div className="space-y-12">
                 {messages.map((msg, i) => {
                    const isMe = msg.senderId === currentUser?.id;
                    return (
                       <div key={msg.id} className={cn("flex flex-col group/msg", isMe ? "items-end" : "items-start")}>
                          <div className={cn(
                            "max-w-[80%] p-10 rounded-[3.5rem] shadow-2xl relative animate-in zoom-in-95 duration-700 select-text",
                            isMe ? "bg-slate-900 text-white rounded-br-none shadow-slate-900/10 border border-white/5" : "bg-white text-slate-700 rounded-bl-none border border-slate-100 shadow-slate-200/20"
                          )}>
                             <p className="text-[17px] font-black leading-relaxed tracking-tight leading-message">{msg.content}</p>
                             <div className={cn("absolute bottom-6 right-8 flex items-center gap-2.5 opacity-0 group-hover/msg:opacity-100 transition-all transform group-hover/msg:translate-x-2", isMe ? "text-white/40" : "text-slate-300")}>
                                <span className="text-[10px] font-black uppercase tracking-[0.2em] tabular-nums">{format(new Date(msg.createdAt), "h:mm a")}</span>
                                {isMe && (msg.isRead ? <CheckCheck className="w-4 h-4 text-blue-500" /> : <Check className="w-4 h-4" />)}
                             </div>
                          </div>
                       </div>
                    );
                 })}
                 <div ref={scrollRef} />
              </div>
           </ScrollArea>

           {/* Input Interface */}
           <div className="p-12 border-t border-slate-50 bg-white relative z-10 shadow-3xl">
              <form onSubmit={sendMessage} className="flex gap-6 p-3 bg-slate-50 rounded-[4rem] shadow-inner relative group/input border-2 border-transparent focus-within:border-blue-200 transition-all">
                 <Input 
                   value={input}
                   onChange={e => setInput(e.target.value)}
                   placeholder="Orchestrate coordination signal data..."
                   className="flex-1 bg-transparent border-none px-10 font-black text-slate-800 placeholder:text-slate-300 h-20 text-xl focus-visible:ring-0 uppercase tracking-tighter"
                 />
                 <Button type="submit" disabled={!input.trim() || sending} className="h-20 w-20 rounded-full bg-blue-600 hover:bg-blue-700 shadow-[0_20px_50px_rgba(37,99,235,0.4)] text-white grid place-items-center active:scale-95 transition-all group/btn disabled:opacity-50">
                    <Send className="w-7 h-7 group-hover/btn:scale-125 group-hover/btn:-rotate-12 transition-transform" />
                 </Button>
              </form>
           </div>
        </Card>
      ) : (
        <Card className="flex-1 rounded-[5rem] border-slate-100 bg-white shadow-4xl shadow-slate-200/40 flex flex-col items-center justify-center p-24 text-center relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-48 opacity-[0.015] pointer-events-none group-hover:rotate-45 transition-transform duration-[4000ms]"><CalendarDays className="w-80 h-80" /></div>
           <div className="relative z-10 max-w-sm space-y-12">
              <div className="mx-auto w-40 h-40 bg-blue-50 rounded-[4rem] grid place-items-center shadow-inner relative animate-bounce duration-[2500ms]">
                 <div className="absolute inset-0 bg-blue-400/20 rounded-[4rem] blur-3xl animate-pulse" />
                 <MessageSquare className="w-16 h-16 text-blue-600 relative z-10" />
              </div>
              <div className="space-y-6">
                 <h3 className="text-4xl font-black text-slate-900 leading-none uppercase tracking-tighter">Coordination Channel</h3>
                 <p className="text-[14px] text-slate-400 font-black uppercase tracking-widest italic leading-relaxed">Select a responder node from the registry to initiate regional coordination signals.</p>
              </div>
              <div className="flex bg-slate-50 p-6 rounded-[3rem] gap-8 shadow-inner border border-slate-100">
                 <div className="flex flex-col items-center gap-3 flex-1">
                    <ShieldCheck className="w-6 h-6 text-emerald-500" />
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Protocol Secure</span>
                 </div>
                 <div className="w-px h-12 bg-slate-200 my-auto" />
                 <div className="flex flex-col items-center gap-3 flex-1">
                    <Smartphone className="w-6 h-6 text-blue-500" />
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Instant Signal</span>
                 </div>
              </div>
           </div>
        </Card>
      )}
    </div>
  );
}
