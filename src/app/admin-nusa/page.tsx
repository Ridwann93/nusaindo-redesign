"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

export default function AdminDashboard() {

    // STATE MANAGEMENT

    // Core Navigation & Contacts State
    const [activeMenu, setActiveMenu] = useState("inbox");
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem("activeMenu");
        if (saved) setActiveMenu(saved);
        setMounted(true); // tandai sudah siap
    }, []);
    const handleSetActiveMenu = (menu: string) => {
        localStorage.setItem("activeMenu", menu);
        setActiveMenu(menu);
    };
    const [contacts, setContacts] = useState<any[]>([]);
    const [editingItem, setEditingItem] = useState<any>(null);
    const [searchTerm, setSearchTerm] = useState("");

    // Project & Tasks State
    const [selectedProject, setSelectedProject] = useState<any>(null);
    const [tasks, setTasks] = useState<any[]>([]);
    const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
    const [tempTaskContent, setTempTaskContent] = useState("");

    // Ticketing State
    const [tickets, setTickets] = useState<any[]>([]);
    const [messages, setMessages] = useState<any[]>([]);
    const [selectedTicket, setSelectedTicket] = useState<any>(null);
    const [ticketReply, setTicketReply] = useState("");

    // State baru untuk menampung editan sementara sebelum disimpan
    const [editedTicket, setEditedTicket] = useState<any>(null);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

    // Convert to Ticket State
    const [showConvertModal, setShowConvertModal] = useState(false);
    const [convertItem, setConvertItem] = useState<any>(null);
    const [convertForm, setConvertForm] = useState({ subject: "", priority: "LOW", category: "General" });
    const [isConverting, setIsConverting] = useState(false);

    // Inbox Chat State
    const [selectedInboxContact, setSelectedInboxContact] = useState<any>(null);
    const [inboxMessages, setInboxMessages] = useState<any[]>([]);
    const [inboxReply, setInboxReply] = useState("");
    const [isSendingInbox, setIsSendingInbox] = useState(false);
    const [isPolling, setIsPolling] = useState(false);
    const inboxBottomRef = useRef<HTMLDivElement>(null);
    const clientChatBottomRef = useRef<HTMLDivElement>(null);
    const [showClientChat, setShowClientChat] = useState(false);

    // Handover State
    const [showHandoverForm, setShowHandoverForm] = useState(false);
    const [handoverData, setHandoverData] = useState<any>(null);
    const [projectTitle, setProjectTitle] = useState("");


    // LIFECYCLE (USE EFFECT)

    useEffect(() => {
        fetchContacts();
        fetchTickets();
    }, []);

    // Auto-polling: cek balasan email setiap 5 detik saat chat dibuka
    useEffect(() => {
        if (!selectedInboxContact || (activeMenu !== 'inbox' && !showClientChat)) return;

        const checkReplies = async () => {
            setIsPolling(true);
            try {
                await fetch(`/api/check-replies?contact_id=${selectedInboxContact.id}`);
                await fetchInboxMessages(selectedInboxContact.id);
            } catch (_) { }
            finally { setIsPolling(false); }
        };

        checkReplies(); 
        const interval = setInterval(checkReplies, 10000);
        return () => clearInterval(interval); 
    }, [selectedInboxContact?.id, activeMenu, showClientChat]);

    // Auto scroll ke bawah setiap ada pesan baru di inbox
    useEffect(() => {
        inboxBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [inboxMessages]);

    // Auto scroll untuk modal chat client di halaman Clients & Contact
    useEffect(() => {
        if (showClientChat) {
            clientChatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [inboxMessages, showClientChat]);


    // API & LOGIC: CONTACTS & HANDOVER


    const fetchContacts = useCallback(async () => {
        const { data, error } = await supabase
            .from("contacts")
            .select("*")
            .order("created_at", { ascending: false });
        if (!error) setContacts(data || []);
    }, []);

    const updateStatus = async (id: string, newStatus: string) => {
        const contact = contacts.find(c => c.id === id);

        if (newStatus === 'DONE' && contact) {
            setHandoverData(contact);
            setShowHandoverForm(true);
        } else {
            const { error } = await supabase.from("contacts").update({ status: newStatus }).eq("id", id);
            if (!error) setContacts(contacts.map(c => c.id === id ? { ...c, status: newStatus } : c));
        }
    };

    const confirmHandover = async () => {
        if (!handoverData || !projectTitle.trim()) {
            alert("Harap isi Judul Projek!");
            return;
        }

        const { error: updateError } = await supabase
            .from("contacts")
            .update({ status: 'DONE', project_title: projectTitle })
            .eq("id", handoverData.id);

        if (!updateError) {

            setShowHandoverForm(false);
            setHandoverData(null);
            setProjectTitle("");
                fetchContacts();
            alert("Project Berhasil Dibuat!");
        }
    };

    const saveEdit = async (e: React.FormEvent) => {
        e.preventDefault();
        const { error } = await supabase.from("contacts").update(editingItem).eq("id", editingItem.id);
        if (!error) {
            setContacts(contacts.map(c => c.id === editingItem.id ? editingItem : c));
            setEditingItem(null);
        }
    };

    const deleteContact = async (id: string) => {
        if (confirm("Hapus data ini?")) {
            const { error } = await supabase.from("contacts").delete().eq("id", id);
            if (!error) setContacts(contacts.filter(c => c.id !== id));
        }
    };

   
    // API & LOGIC: PROJECT TASKS
   

    const fetchTasks = async (projectId: string) => {
        const { data, error } = await supabase
            .from("project_tasks")
            .select("*")
            .eq("project_id", projectId)
            .order("created_at", { ascending: true });
        if (!error) setTasks(data || []);
    };

    const addTask = async (status: string, content: string) => {
        if (!content.trim() || !selectedProject) return;

        const { data, error } = await supabase
            .from("project_tasks")
            .insert([{
                project_id: selectedProject.id,
                content: content,
                status: status,
                is_completed: false
            }])
            .select();

        if (!error && data) setTasks([...tasks, data[0]]);
    };

    const handleInputTaskSubmit = (e: React.KeyboardEvent<HTMLInputElement>, colId: string) => {
        if (e.key === 'Enter') {
            const value = e.currentTarget.value;
            if (value.trim()) {
                addTask(colId, value);
                e.currentTarget.value = "";
            }
        }
    };

    const updateTaskStatus = async (taskId: string, newStatus: string) => {
        const { error } = await supabase.from("project_tasks").update({ status: newStatus }).eq("id", taskId);
        if (!error) setTasks(tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
    };

    const toggleTaskComplete = async (task: any) => {
        const { error } = await supabase.from("project_tasks").update({ is_completed: !task.is_completed }).eq("id", task.id);
        if (!error) setTasks(tasks.map(t => t.id === task.id ? { ...t, is_completed: !task.is_completed } : t));
    };

    const saveInlineTask = async (taskId: string) => {
        if (!tempTaskContent.trim()) {
            setEditingTaskId(null);
            return;
        }

        const { error } = await supabase.from("project_tasks").update({ content: tempTaskContent }).eq("id", taskId);
        if (!error) setTasks(tasks.map(t => t.id === taskId ? { ...t, content: tempTaskContent } : t));
        setEditingTaskId(null);
    };

    const deleteTask = async (id: string) => {
        const { error } = await supabase.from("project_tasks").delete().eq("id", id);
        if (!error) setTasks(tasks.filter(t => t.id !== id));
    };


    // API & LOGIC: TICKETING
 

    const fetchTickets = useCallback(async () => {
        const { data, error } = await supabase
            .from('tickets')
            .select('*, contacts(nama, email)')
            .order('created_at', { ascending: false });
        if (!error) setTickets(data || []);
    }, []);

    const fetchMessages = async (ticketId: string) => {
        const { data, error } = await supabase
            .from('ticket_messages')
            .select('*')
            .eq('ticket_id', ticketId)
            .order('created_at', { ascending: true });
        if (!error) setMessages(data || []);
    };

    const sendReply = async (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && ticketReply.trim() && selectedTicket) {
            const { error } = await supabase.from('ticket_messages').insert({
                ticket_id: selectedTicket.id,
                message: ticketReply,
                sender_role: 'ADMIN'
            });
            if (!error) {
                setTicketReply("");
                fetchMessages(selectedTicket.id);
            } else {
                alert("Gagal mengirim pesan");
            }
        }
    };

    const handleManageTicket = (ticket: any) => {
        setSelectedTicket(ticket);
        setEditedTicket({ ...ticket });
    };

    const confirmAndSaveTicket = async () => {
        if (!editedTicket) return;

        const clientEmail = editedTicket.contacts?.email;
        const clientName = editedTicket.contacts?.nama || 'Pelanggan';

        if (!clientEmail) {
            alert("Gagal: Email klien tidak ditemukan di data kontak. Tidak bisa mengirim notifikasi.");
            setIsUpdatingStatus(false);
            return;
        }

        setIsUpdatingStatus(true);

        try {
            const { error } = await supabase
                .from('tickets')
                .update({
                    status: editedTicket.status,
                    priority: editedTicket.priority,
                    category: editedTicket.category
                })
                .eq('id', editedTicket.id);

            if (error) throw error;

            // Kirim Email Notifikasi ke User
            await fetch('/api/send-email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    to: clientEmail,
                    ticketId: editedTicket.id.toString().slice(0, 8),
                    newStatus: editedTicket.status,
                    ticketSubject: editedTicket.subject,
                    nama: clientName
                })
            });

            // Update tampilan tabel lokal
            setTickets(tickets.map(t => t.id === editedTicket.id ? editedTicket : t));

            setShowConfirmModal(false);
            setSelectedTicket(null);
            setEditedTicket(null);
            alert("Tiket berhasil diperbarui & Email terkirim!");

        } catch (error) {
            console.error("Error updating ticket:", error);
            alert("Gagal menyimpan perubahan tiket.");
        } finally {
            setIsUpdatingStatus(false);
        }
    };

    const handleOpenConvertModal = (item: any) => {
        setConvertItem(item);
        setConvertForm({
            subject: item.pesan ? item.pesan.slice(0, 60) : `Pesan dari ${item.nama}`,
            priority: "LOW",
            category: "General",
        });
        setShowConvertModal(true);
    };

    const submitConvertToTicket = async () => {
        if (!convertItem || !convertForm.subject.trim()) {
            alert("Harap isi judul tiket!");
            return;
        }
        setIsConverting(true);
        try {
            const { error } = await supabase.from('tickets').insert({
                contact_id: convertItem.id,
                subject: convertForm.subject,
                status: 'OPEN',
                priority: convertForm.priority,
                category: convertForm.category,
            });
            if (error) throw error;

            await fetchTickets();
            setShowConvertModal(false);
            setConvertItem(null);
            alert(`✅ Pesan dari "${convertItem.nama}" berhasil dikonversi menjadi tiket!`);
        } catch (err) {
            console.error(err);
            alert("Gagal membuat tiket. Cek koneksi atau struktur tabel.");
        } finally {
            setIsConverting(false);
        }
    };


    // HELPER FUNCTIONS


    const fetchInboxMessages = async (contactId: string) => {
        const { data, error } = await supabase
            .from('inbox_messages')
            .select('*')
            .eq('contact_id', contactId)
            .order('created_at', { ascending: true });
        if (!error) setInboxMessages(data || []);
    };

    const sendInboxMessage = async () => {
        if (!inboxReply.trim() || !selectedInboxContact || isSendingInbox) return;
        setIsSendingInbox(true);
        const messageText = inboxReply;

        try {
            // Simpan pesan ke Supabase
            const { error: dbError } = await supabase.from('inbox_messages').insert({
                contact_id: selectedInboxContact.id,
                message: messageText,
                sender_role: 'ADMIN'
            });

            if (dbError) {
                console.error("Supabase error:", dbError);
                alert(`Gagal menyimpan pesan ke database.\n\nDetail: ${dbError.message}\n\nPastikan tabel 'inbox_messages' sudah dibuat di Supabase.`);
                return;
            }

            // Pesan berhasil disimpan, langsung update UI
            setInboxReply("");
            fetchInboxMessages(selectedInboxContact.id);

            // Kirim email
            if (selectedInboxContact.email) {
                fetch('/api/send-inbox-reply', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        to: selectedInboxContact.email,
                        nama: selectedInboxContact.nama,
                        customMessage: messageText,
                    })
                }).catch((emailErr) => {
                    console.warn("Email gagal terkirim (pesan tetap tersimpan):", emailErr);
                });
            }

        } catch (err) {
            console.error("Unexpected error:", err);
            alert("Terjadi kesalahan tak terduga. Cek console untuk detail.");
        } finally {
            setIsSendingInbox(false);
        }
    };

    const hubungiWA = (nomor: string, nama: string) => {
        if (!nomor) { alert("Nomor WhatsApp tidak tersedia."); return; }
        const cleanNumber = nomor.replace(/\D/g, '');
        const formattedNumber = cleanNumber.startsWith('0') ? '62' + cleanNumber.slice(1) : cleanNumber;
        const teks = `Halo ${nama}, kami dari Nusa Indo Tech ingin menindaklanjuti pesan Anda.`;
        window.open(`https://wa.me/${formattedNumber}?text=${encodeURIComponent(teks)}`, '_blank');
    };


    // RENDER UI
 
    if (!mounted) return null;
    return (
        <div className="min-h-screen bg-[#f4f7fe] flex">
            {/* SIDEBAR */}
            <div className="w-64 bg-[#1d1d1f] text-white flex flex-col fixed h-full z-20">
                <div className="p-8">
                    <h1 className="text-xl font-extrabold tracking-tighter text-yellow-500">
                        NUSA INDO <span className="text-white font-light">CRM</span>
                    </h1>
                </div>

                <nav className="flex-1 px-4 space-y-1">
                    {["dashboard", "inbox", "project-board", "clients & contact", "tickets"].map((menu) => (
                        <button
                            key={menu}
                            onClick={() => { handleSetActiveMenu(menu); setSelectedProject(null); }}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-lg font-semibold capitalize ${activeMenu === menu
                                ? 'bg-yellow-500 text-black shadow-lg shadow-yellow-500/20'
                                : 'hover:bg-white/5 text-gray-400'
                                }`}
                        >
                            <span>{menu.replace("-", " ")}</span>
                        </button>
                    ))}
                </nav>
            </div>

            {/* MAIN CONTENT AREA */}
            <div className="flex-1 ml-64 flex flex-col min-h-screen">
                <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 p-5 sticky top-0 z-10 flex justify-between items-center px-8">
                    <h2 className="text-sm font-black text-gray-800 uppercase tracking-widest">{activeMenu.replace("-", " ")}</h2>
                </header>

                <main className="p-8">
                    {/* MENU: DASHBOARD */}
                    {activeMenu === "dashboard" && (
                        <div className="space-y-8 animate-in fade-in duration-700">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                                {/* Card 1 */}
                                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 border-l-4 border-l-blue-500 transition-all hover:shadow-md">
                                    <p className="text-gray-400 text-[10px] font-bold uppercase tracking-wider">New Leads</p>
                                    <h3 className="text-4xl font-black mt-2 text-gray-900">{contacts.filter(c => c.status === 'NEW').length}</h3>
                                    <div className="mt-4 text-[10px] font-bold text-blue-500 bg-blue-50 w-fit px-2 py-1 rounded-lg">Butuh Respon</div>
                                </div>

                                {/* Card 2 */}
                                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 border-l-4 border-l-orange-500 transition-all hover:shadow-md">
                                    <p className="text-gray-400 text-[10px] font-bold uppercase tracking-wider">In Discussion</p>
                                    <h3 className="text-4xl font-black mt-2 text-gray-900">{contacts.filter(c => c.status === 'FOLLOW_UP').length}</h3>
                                    <div className="mt-4 text-[10px] font-bold text-orange-500 bg-orange-50 w-fit px-2 py-1 rounded-lg">Sedang Negosiasi</div>
                                </div>

                                {/* Card 3 */}
                                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 border-l-4 border-l-green-500 transition-all hover:shadow-md">
                                    <p className="text-gray-400 text-[10px] font-bold uppercase tracking-wider">Closing/Deal</p>
                                    <h3 className="text-4xl font-black mt-2 text-green-600">{contacts.filter(c => c.status === 'DONE').length}</h3>
                                    <div className="mt-4 text-[10px] font-bold text-green-600 bg-green-50 w-fit px-2 py-1 rounded-lg">Konversi Berhasil</div>
                                </div>

                                {/* Card 4 */}
                                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 border-l-4 border-l-red-500 transition-all hover:shadow-md">
                                    <p className="text-gray-400 text-[10px] font-bold uppercase tracking-wider">Pending Tickets</p>
                                    <h3 className="text-4xl font-black mt-2 text-red-600">{tickets.filter(t => t.status === 'OPEN').length}</h3>
                                    <div className="mt-4 text-[10px] font-bold text-red-600 bg-red-50 w-fit px-2 py-1 rounded-lg">Perlu Selesai</div>
                                </div>
                            </div>

                            <div className="bg-white p-8 rounded-4xl shadow-sm border border-gray-100 h-100 flex flex-col">
                                <h4 className="text-sm font-black text-gray-800 uppercase tracking-widest mb-6">Pipeline Performance</h4>
                                <div className="flex-1 text-[10px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={[
                                                { name: 'Total', qty: contacts.length },
                                                { name: 'New', qty: contacts.filter(c => c.status === 'NEW').length },
                                                { name: 'Discuss', qty: contacts.filter(c => c.status === 'FOLLOW_UP').length },
                                                { name: 'Closing', qty: contacts.filter(c => c.status === 'DONE').length },
                                            ]}
                                        >
                                            <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                            <YAxis axisLine={false} tickLine={false} allowDecimals={false} />
                                            <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '15px', border: 'none' }} />
                                            <Bar dataKey="qty" fill="#1d1d1f" radius={[10, 10, 0, 0]} barSize={40} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* MENU: INBOX */}
                    {activeMenu === "inbox" && (
                        <div className="flex bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden" style={{ height: 'calc(100vh - 160px)' }}>

                            {/*LEFT PANEL: CONTACT LIST */}
                            <div className="w-80 shrink-0 flex flex-col border-r border-gray-100">
                                {/* Search */}
                                <div className="p-4 border-b border-gray-100">
                                    <div className="relative">
                                        <span className="absolute inset-y-0 left-3 flex items-center text-gray-400 text-sm">
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth="1.5"
                                                stroke="currentColor"
                                                className="w-5 h-5"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                                                />
                                            </svg>
                                        </span>
                                        <input
                                            type="text"
                                            placeholder="Cari nama atau email..."
                                            className="w-full bg-gray-50 py-2.5 pl-9 pr-3 rounded-xl outline-none focus:ring-2 focus:ring-black/10 transition-all font-medium text-md"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                    </div>
                                </div>

                                {/* Contact List Items */}
                                <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
                                    {contacts
                                        .filter(c => c.status?.toUpperCase() !== 'DONE')
                                        .filter(c =>
                                            c.nama?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                            c.email?.toLowerCase().includes(searchTerm.toLowerCase())
                                        )
                                        .sort((a, b) => {
                                            if (a.status === 'NEW' && b.status !== 'NEW') return -1;
                                            if (a.status !== 'NEW' && b.status === 'NEW') return 1;
                                            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
                                        })
                                        .map((item) => {
                                            const isNew = item.status === 'NEW';
                                            const isSelected = selectedInboxContact?.id === item.id;
                                            return (
                                                <div
                                                    key={item.id}
                                                    onClick={() => { setSelectedInboxContact(item); fetchInboxMessages(item.id); }}
                                                    className={`flex items-center gap-3 px-4 py-4 cursor-pointer transition-all hover:bg-gray-50 ${isSelected ? 'bg-yellow-50 border-l-4 border-l-yellow-400' : 'border-l-4 border-l-transparent'}`}
                                                >
                                                    {/* Avatar */}
                                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-sm font-black ${isNew ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'}`}>
                                                        {item.nama?.charAt(0)?.toUpperCase() || '?'}
                                                    </div>
                                                    {/* Info */}
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="font-bold text-gray-900 text-md truncate">{item.nama}</span>
                                                            {isNew && <span className="shrink-0 w-2 h-2 rounded-full bg-blue-500"></span>}
                                                        </div>
                                                        <div className="text-[12px] text-gray-400 mt-1">
                                                            {new Date(item.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    }
                                    {/* Empty state */}
                                    {contacts.filter(c => c.status?.toUpperCase() !== 'DONE' && (c.nama?.toLowerCase().includes(searchTerm.toLowerCase()) || c.email?.toLowerCase().includes(searchTerm.toLowerCase()))).length === 0 && (
                                        <div className="p-10 text-center text-gray-300 text-xs font-bold uppercase tracking-widest">
                                            Data tidak ditemukan
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/*RIGHT PANEL: CHAT VIEW*/}
                            <div className="flex-1 flex flex-col min-w-0">
                                {selectedInboxContact ? (
                                    <>
                                        {/* Chat Header */}
                                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50 shrink-0">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-black text-gray-600 text-sm">
                                                    {selectedInboxContact.nama?.charAt(0)?.toUpperCase() || '?'}
                                                </div>
                                                <div>
                                                    <div className="font-black text-gray-900 text-md">{selectedInboxContact.nama}</div>
                                                    <div className="flex items-center gap-1.5 mt-0.5">
                                                        <span className={`w-1.5 h-1.5 rounded-full ${isPolling ? 'bg-yellow-400 animate-pulse' : 'bg-green-400'}`}></span>
                                                        <span className="text-[10px] text-gray-400">{isPolling ? 'Mengecek email...' : 'Live • memperbarui otomatis'}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            {/* Action buttons */}
                                            <div className="flex items-center gap-2">
                                                {/* Pipeline Stage */}
                                                <select
                                                    value={selectedInboxContact.status}
                                                    onChange={(e) => { updateStatus(selectedInboxContact.id, e.target.value); setSelectedInboxContact({ ...selectedInboxContact, status: e.target.value }); }}
                                                    className={`text-[11px] font-black uppercase px-3 py-2 rounded-xl border-none cursor-pointer transition-all ${selectedInboxContact.status === 'NEW' ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-600'}`}
                                                >
                                                    <option value="NEW">New Lead</option>
                                                    <option value="FOLLOW_UP">In Discussion</option>
                                                    <option value="DONE">Closing / Deal</option>
                                                </select>

                                                {/* Convert to Ticket */}
                                                <button onClick={() => handleOpenConvertModal(selectedInboxContact)} className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-all border border-purple-100 shadow-sm" title="Konversi ke Tiket">
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5H7a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9l-4-4z" /><polyline points="15 5 15 9 19 9" /><line x1="9" y1="14" x2="15" y2="14" /><line x1="9" y1="11" x2="12" y2="11" /></svg>
                                                </button>
                                                {/* Delete */}
                                                <button onClick={() => { deleteContact(selectedInboxContact.id); setSelectedInboxContact(null); }} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all border border-red-100 shadow-sm" title="Hapus">
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                                                </button>
                                            </div>
                                        </div>

                                        {/* Chat Messages */}
                                        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4 bg-[#f9f9fb]">
                                            {/* Pesan pertama dari klien */}
                                            {selectedInboxContact.pesan && (
                                                <div className="flex justify-start gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-black text-gray-500 shrink-0">
                                                        {selectedInboxContact.nama?.charAt(0)?.toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-gray-100 max-w-md">
                                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Pesan Awal</p>
                                                            <p className="text-sm text-gray-700 leading-relaxed">{selectedInboxContact.pesan}</p>
                                                        </div>
                                                        <p className="text-[10px] text-gray-400 mt-1 ml-1">
                                                            {new Date(selectedInboxContact.created_at).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}

                                            {/* History balasan */}
                                            {inboxMessages.map((msg) => (
                                                <div key={msg.id} className={`flex gap-3 ${msg.sender_role === 'ADMIN' ? 'justify-end' : 'justify-start'}`}>
                                                    {msg.sender_role !== 'ADMIN' && (
                                                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-black text-gray-500 shrink-0">
                                                            {selectedInboxContact.nama?.charAt(0)?.toUpperCase()}
                                                        </div>
                                                    )}
                                                    <div className={`flex flex-col ${msg.sender_role === 'ADMIN' ? 'items-end' : 'items-start'}`}>
                                                        <div className={`rounded-2xl px-4 py-3 max-w-md shadow-sm ${msg.sender_role === 'ADMIN' ? 'bg-[#1d1d1f] text-white rounded-tr-sm' : 'bg-white text-gray-800 rounded-tl-sm border border-gray-100'}`}>
                                                            <p className="text-sm leading-relaxed">{msg.message}</p>
                                                        </div>
                                                        <p className="text-[12px] text-gray-400 mt-1 mx-1">
                                                            {new Date(msg.created_at).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                                        </p>
                                                    </div>
                                                    {msg.sender_role === 'ADMIN' && (
                                                        <div className="w-8 h-8 rounded-full bg-[#1d1d1f] flex items-center justify-center text-xs font-black text-yellow-400 shrink-0">A</div>
                                                    )}
                                                </div>
                                            ))}
                                            <div ref={inboxBottomRef} />
                                        </div>

                                        {/* Chat Input */}
                                        <div className="px-6 py-4 border-t border-gray-100 bg-white shrink-0">
                                            <div className="flex gap-3 items-center">
                                                <input
                                                    type="text"
                                                    value={inboxReply}
                                                    onChange={(e) => setInboxReply(e.target.value)}
                                                    onKeyDown={(e) => { if (e.key === 'Enter') sendInboxMessage(); }}
                                                    placeholder="Ketik balasan..."
                                                    className="flex-1 bg-gray-50 border border-gray-200 rounded-2xl px-5 py-3 text-sm outline-none focus:border-black transition-all font-medium"
                                                    disabled={isSendingInbox}
                                                />
                                                <button
                                                    onClick={sendInboxMessage}
                                                    disabled={isSendingInbox || !inboxReply.trim()}
                                                    className="bg-[#1d1d1f] text-white px-6 py-3 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-yellow-500 hover:text-black transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0 flex items-center gap-2"
                                                >
                                                    {isSendingInbox ? (
                                                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                                    ) : (
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                                                    )}
                                                    Kirim
                                                </button>
                                            </div>
                                            <p className="text-[10px] text-gray-300 mt-2 ml-1">Balasan akan dikirim via email ke {selectedInboxContact.email || '(email tidak tersedia)'}</p>
                                        </div>
                                    </>
                                ) : (
                                    /* Empty state - belum pilih kontak */
                                    <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 text-gray-300">
                                        <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-400">Pilih kontak</p>
                                            <p className="text-xs mt-1">Klik nama di sebelah kiri untuk membuka percakapan</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* MENU: PROJECT BOARD */}
                    {activeMenu === "project-board" && (
                        <div>
                            {!selectedProject ? (
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    {contacts.filter(c => c.status?.toUpperCase() === 'DONE').map((project) => (
                                        <div
                                            key={project.id}
                                            onClick={() => { setSelectedProject(project); fetchTasks(project.id); }}
                                            className="bg-white p-6 rounded-4xl border-2 border-gray-100 hover:border-black cursor-pointer transition-all shadow-sm group"
                                        >
                                            <div className="bg-yellow-400 text-black text-[10px] font-black px-3 py-1.5 rounded-full w-fit mb-4 uppercase tracking-wider">
                                                Project Active
                                            </div>
                                            <h3 className="text-xl font-extrabold text-black leading-tight mb-2">
                                                {project.project_title || "Tanpa Judul Projek"}
                                            </h3>
                                            <div className="flex items-center gap-2 mb-4">
                                                <span className="text-sm font-bold text-black">Client:</span>
                                                <span className="text-sm font-medium text-gray-800 bg-gray-100 px-2 py-0.5 rounded-lg">{project.nama}</span>
                                            </div>

                                            <div className="mt-6 pt-5 border-t-2 border-gray-100 flex justify-between items-center text-xs font-black text-black uppercase tracking-widest">
                                                <span>Lihat Progress</span>
                                                <span className="text-xl group-hover:translate-x-2 transition-transform">→</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="animate-in fade-in duration-500">
                                    <button onClick={() => setSelectedProject(null)} className="mb-6 flex items-center gap-2 text-[10px] font-black text-gray-400 hover:text-black tracking-widest">
                                        ← KEMBALI KE DAFTAR PROJEK
                                    </button>
                                    <div className="mb-8 flex justify-between items-end">
                                        <div>
                                            <h2 className="text-3xl font-black text-gray-900 tracking-tighter">{selectedProject.nama}</h2>
                                            <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest font-bold">Internal Task Tracker</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-6 overflow-x-auto pb-6 custom-scrollbar">
                                        {['todo', 'doing', 'done'].map((colId) => (
                                            <div key={colId} className="shrink-0 w-80">
                                                <div className="flex items-center justify-between mb-4 px-4 uppercase tracking-[0.2em] text-[10px] font-black text-gray-500">
                                                    <span>{colId}</span>
                                                    <span className="bg-white px-2 py-0.5 rounded-lg border border-gray-100">{tasks.filter(t => t.status === colId).length}</span>
                                                </div>
                                                <div
                                                    className="bg-gray-100/50 p-3 rounded-4xl min-h-125 border-2 border-dashed border-gray-200"
                                                    onDragOver={(e) => e.preventDefault()}
                                                    onDrop={(e) => updateTaskStatus(e.dataTransfer.getData("taskId"), colId)}
                                                >
                                                    <input
                                                        type="text"
                                                        placeholder="+ Tambah catatan..."
                                                        className="w-full p-4 mb-4 rounded-2xl text-[11px] font-bold border-none shadow-sm focus:ring-2 focus:ring-yellow-500"
                                                        onKeyDown={(e) => handleInputTaskSubmit(e, colId)}
                                                    />
                                                    <div className="space-y-3">
                                                        {tasks.filter(t => t.status === colId).map((task) => (
                                                            <div
                                                                key={task.id}
                                                                draggable
                                                                onDragStart={(e) => e.dataTransfer.setData("taskId", task.id)}
                                                                className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 group cursor-grab active:cursor-grabbing hover:shadow-md transition-all"
                                                            >
                                                                <div className="flex items-start gap-3">
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={task.is_completed}
                                                                        onChange={() => toggleTaskComplete(task)}
                                                                        className="mt-1 w-4 h-4 rounded-lg border-gray-200 text-yellow-500 focus:ring-yellow-500"
                                                                    />
                                                                    <div className="flex-1">
                                                                        {editingTaskId === task.id ? (
                                                                            <input
                                                                                autoFocus
                                                                                className="w-full bg-yellow-50 border border-yellow-200 px-2 py-1 rounded-md text-xs font-bold text-gray-700 outline-none focus:ring-1 focus:ring-yellow-500"
                                                                                value={tempTaskContent}
                                                                                onChange={(e) => setTempTaskContent(e.target.value)}
                                                                                onBlur={() => saveInlineTask(task.id)}
                                                                                onKeyDown={(e) => {
                                                                                    if (e.key === 'Enter') saveInlineTask(task.id);
                                                                                    if (e.key === 'Escape') setEditingTaskId(null);
                                                                                }}
                                                                            />
                                                                        ) : (
                                                                            <p className={`text-xs font-bold leading-relaxed ${task.is_completed ? 'line-through text-gray-300' : 'text-gray-700'}`}>
                                                                                {task.content}
                                                                            </p>
                                                                        )}
                                                                    </div>
                                                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                        <button
                                                                            onClick={() => { setEditingTaskId(task.id); setTempTaskContent(task.content); }}
                                                                            className="p-1 hover:bg-blue-50 rounded-md transition-colors text-blue-500" title="Edit"
                                                                        >
                                                                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" /><path d="m15 5 4 4" /></svg>
                                                                        </button>
                                                                        <button
                                                                            onClick={() => deleteTask(task.id)}
                                                                            className="p-1 hover:bg-red-50 rounded-md transition-colors text-red-500" title="Hapus"
                                                                        >
                                                                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /><line x1="10" x2="10" y1="11" y2="17" /><line x1="14" x2="14" y1="11" y2="17" /></svg>
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* MENU: CLIENTS */}
                    {activeMenu === "clients & contact" && (
                        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50/50 border-b border-gray-100">
                                    <tr>
                                        <th className="px-6 py-4 text-md font-bold uppercase text-gray-400">Client Name</th>
                                        <th className="px-6 py-4 text-md font-bold uppercase text-gray-400 text-center">Identity Status</th>
                                        <th className="px-6 py-4 text-md font-bold uppercase text-gray-400 text-center">Direct Contact</th>
                                        <th className="px-6 py-4 text-md font-bold uppercase text-gray-400 text-center">Management</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {contacts.filter(c => c.status?.toUpperCase() === 'DONE').map((client) => (
                                        <tr key={client.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-5">
                                                <div className="font-bold text-gray-900 text-lg">{client.nama}</div>
                                                <div className="text-[12px] text-gray-400 uppercase tracking-tighter">Verified Account</div>
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <span className="bg-green-100 text-green-700 text-[12px] font-black px-3 py-1 rounded-full">ACTIVE CLIENT</span>
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <div className="flex justify-center gap-2">
                                                    <button onClick={() => hubungiWA(client.whatsapp, client.nama)} className="text-[12px] font-extrabold text-green-600 border border-green-200 px-4 py-2 rounded-xl hover:bg-green-50 transition-all">WHATSAPP</button>
                                                    <button onClick={() => { setSelectedInboxContact(client); fetchInboxMessages(client.id); setShowClientChat(true); }} className="text-[12px] font-extrabold text-blue-600 border border-blue-200 px-4 py-2 rounded-xl hover:bg-blue-50 transition-all">EMAIL</button>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <button
                                                    onClick={() => { if (confirm(`Buka kembali interaksi dengan ${client.nama}? Data akan dikembalikan ke Inbox.`)) updateStatus(client.id, 'FOLLOW_UP'); }}
                                                    className="text-[12px] font-black text-gray-400 hover:text-blue-600 uppercase tracking-widest border border-transparent hover:border-blue-100 px-4 py-2 rounded-xl transition-all"
                                                >
                                                    RE-OPEN CASE
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* MENU: Tickets */}
                    {activeMenu === "tickets" && (
                        <div className="bg-white rounded-t-lg shadow-sm border border-gray-200 overflow-hidden">
                            <div className="p-4 border-b border-gray-200 text-sm font-semibold text-gray-600 bg-[#fbfbfe]">
                                {tickets.length} tickets
                            </div>
                            <table className="w-full text-left">
                                <thead className="bg-[#f6f3f7] border-b border-gray-200">
                                    <tr>
                                        <th className="px-6 py-3 text-md font-bold text-gray-600">Ticket Name</th>
                                        <th className="px-6 py-3 text-md font-bold text-gray-600">Status</th>
                                        <th className="px-6 py-3 text-md font-bold text-gray-600">Category</th>
                                        <th className="px-6 py-3 text-md font-bold text-gray-600">Priority</th>
                                        <th className="px-6 py-3 text-md font-bold text-gray-600 text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {tickets.map((ticket) => (
                                        <tr key={ticket.id} className="hover:bg-gray-50 transition-all">

                                            {/* TICKET NAME (SUBJECT) */}
                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => { setSelectedTicket(ticket); fetchMessages(ticket.id); }}
                                                    className="font-bold text-[#7A3B69] hover:underline text-lg text-left"
                                                >
                                                    {ticket.subject || "No Subject"}
                                                </button>
                                                <div className="text-md text-gray-500 mt-0.5">Ticket #{ticket.id.toString().slice(0, 8)}</div>
                                            </td>

                                            {/* TICKET STATUS */}
                                            <td className="px-6 py-4">
                                                <span className={`text-md font-semibold ${ticket.status === 'New' ? 'text-blue-600' :
                                                    ticket.status === 'In Progress' ? 'text-orange-600' :
                                                        ticket.status === 'Waiting' ? 'text-purple-600' :
                                                            'text-gray-500'
                                                    }`}>
                                                    {ticket.status || 'New'}
                                                </span>
                                            </td>

                                            {/* CATEGORY */}
                                            <td className="px-6 py-4">
                                                <span className="px-3 py-1 rounded-full border border-gray-200 bg-gray-50 text-gray-700 text-md font-semibold capitalize">
                                                    {ticket.category || 'General'}
                                                </span>
                                            </td>

                                            {/* PRIORITY */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <span className={`w-2 h-2 rounded-full ${ticket.priority?.toUpperCase() === 'HIGH' ? 'bg-red-500' :
                                                        ticket.priority?.toUpperCase() === 'MEDIUM' ? 'bg-yellow-500' : 'bg-green-500'
                                                        }`}></span>
                                                    <span className="text-md text-gray-600 font-medium capitalize">
                                                        {ticket.priority || 'Low'}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* ACTION */}
                                            <td className="px-6 py-4 text-center">
                                                <button
                                                    onClick={() => handleManageTicket(ticket)}
                                                    className="text-md font-semibold border border-gray-300 bg-white text-gray-700 px-3 py-1.5 rounded-md hover:bg-gray-50 transition-all shadow-sm"
                                                >
                                                    Manage
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* 1. MODAL PENGATURAN TIKET */}
                    {selectedTicket && editedTicket && !showConfirmModal && (
                        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-100">
                            <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">

                                {/* Header Modal */}
                                <div className="p-6 border-b border-gray-100 flex justify-between items-start bg-gray-50/50">
                                    <div>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Manage Ticket #{editedTicket.id.toString().slice(0, 8)}</p>
                                        <h2 className="font-black text-gray-900 text-lg leading-tight">{editedTicket.subject}</h2>
                                    </div>
                                    <button onClick={() => setSelectedTicket(null)} className="text-gray-400 hover:text-red-500 bg-white border border-gray-200 p-2 rounded-full transition-colors">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                    </button>
                                </div>

                                {/* Body Modal - Form Pengaturan */}
                                <div className="p-6 space-y-5 bg-white">
                                    {/* Pilihan Status */}
                                    <div>
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Status Tiket</label>
                                        <select
                                            value={editedTicket.status}
                                            onChange={(e) => setEditedTicket({ ...editedTicket, status: e.target.value })}
                                            className="w-full bg-gray-50 border border-gray-200 text-sm font-bold text-gray-800 rounded-xl p-3 outline-none focus:border-blue-500 transition-all cursor-pointer"
                                        >
                                            <option value="New">New</option>
                                            <option value="OPEN">Open</option>
                                            <option value="In Progress">In Progress</option>
                                            <option value="Waiting">Waiting</option>
                                            <option value="CLOSED">Closed / Resolved</option>
                                        </select>
                                    </div>

                                    {/* Pilihan Priority */}
                                    <div>
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Prioritas</label>
                                        <select
                                            value={editedTicket.priority || "LOW"}
                                            onChange={(e) => setEditedTicket({ ...editedTicket, priority: e.target.value })}
                                            className="w-full bg-gray-50 border border-gray-200 text-sm font-bold text-gray-800 rounded-xl p-3 outline-none focus:border-blue-500 transition-all cursor-pointer"
                                        >
                                            <option value="LOW">Low</option>
                                            <option value="MEDIUM">Medium</option>
                                            <option value="HIGH">High (Urgent)</option>
                                        </select>
                                    </div>

                                    {/* Pilihan Category */}
                                    <div>
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Kategori Masalah</label>
                                        <select
                                            value={editedTicket.category || "General"}
                                            onChange={(e) => setEditedTicket({ ...editedTicket, category: e.target.value })}
                                            className="w-full bg-gray-50 border border-gray-200 text-sm font-bold text-gray-800 rounded-xl p-3 outline-none focus:border-blue-500 transition-all cursor-pointer"
                                        >
                                            <option value="General">General Inquiry</option>
                                            <option value="Technical">Technical Support</option>
                                            <option value="Billing">Billing & Payment</option>
                                            <option value="Bug">Bug Report</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Footer Modal - Tombol Simpan */}
                                <div className="p-6 border-t border-gray-100 bg-gray-50/50">
                                    <button
                                        onClick={() => setShowConfirmModal(true)}
                                        className="w-full bg-[#1d1d1f] text-white py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg"
                                    >
                                        Simpan Pengaturan
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 2. MODAL KONFIRMASI */}
                    {showConfirmModal && editedTicket && (
                        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-110">
                            <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-6 text-center animate-in zoom-in-95 duration-200">
                                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white shadow-sm">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                                </div>
                                <h3 className="font-black text-gray-900 text-lg">Konfirmasi Update Tiket</h3>
                                <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                                    Anda akan menyimpan perubahan tiket ini.<br />
                                    Sistem akan otomatis <b>mengirimkan email</b> ke klien terkait status terbarunya.
                                </p>

                                <div className="flex gap-3 mt-6">
                                    <button
                                        onClick={() => setShowConfirmModal(false)}
                                        disabled={isUpdatingStatus}
                                        className="flex-1 py-3 rounded-xl font-bold text-xs uppercase tracking-widest bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors disabled:opacity-50"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        onClick={confirmAndSaveTicket}
                                        disabled={isUpdatingStatus}
                                        className="flex-1 py-3 rounded-xl font-bold text-xs uppercase tracking-widest bg-blue-600 text-white hover:bg-blue-700 transition-colors flex justify-center items-center disabled:opacity-50 shadow-md"
                                    >
                                        {isUpdatingStatus ? 'Loading...' : 'Ya, Simpan'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            </div>

            {/* MODAL EDIT DATA LEAD */}
            {editingItem && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-100">
                    <div className="bg-white rounded-4xl p-8 max-w-md w-full shadow-2xl">
                        <h2 className="text-2xl font-black mb-6 text-gray-900">Edit Lead</h2>
                        <form onSubmit={saveEdit} className="space-y-4">
                            <input type="text" value={editingItem.nama} onChange={(e) => setEditingItem({ ...editingItem, nama: e.target.value })} className="w-full bg-gray-50 border-none p-4 rounded-2xl outline-none text-sm font-medium" placeholder="Nama" />
                            <textarea value={editingItem.pesan} onChange={(e) => setEditingItem({ ...editingItem, pesan: e.target.value })} className="w-full bg-gray-50 border-none p-4 rounded-2xl outline-none text-sm font-medium" rows={3} />
                            <div className="flex gap-4 pt-4">
                                <button type="button" onClick={() => setEditingItem(null)} className="flex-1 font-bold text-gray-400 text-xs uppercase">BATAL</button>
                                <button type="submit" className="flex-1 bg-black text-white py-4 rounded-2xl font-black text-xs hover:bg-yellow-500 transition-all uppercase">Simpan</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL HANDOVER PROJECT */}
            {showHandoverForm && handoverData && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-110">
                    <div className="bg-white rounded-4xl p-8 max-w-lg w-full shadow-2xl border border-gray-100 text-black">
                        <h2 className="text-2xl font-black mb-2">Final Handover 🚀</h2>
                        <p className="text-gray-400 text-[10px] mb-6 uppercase tracking-widest font-bold">Setup Projek Baru</p>

                        <div className="space-y-4">
                            <div>
                                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Judul Projek</label>
                                <input
                                    type="text"
                                    className="w-full bg-gray-50 border-2 border-transparent focus:border-black p-4 rounded-2xl outline-none text-sm font-bold mt-1 transition-all"
                                    placeholder="Contoh: Website E-Commerce"
                                    value={projectTitle}
                                    onChange={(e) => setProjectTitle(e.target.value)}
                                />
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button onClick={() => { setShowHandoverForm(false); setProjectTitle(""); }} className="flex-1 font-bold text-gray-400 text-xs uppercase">BATAL</button>
                                <button onClick={confirmHandover} className="flex-1 bg-black text-white py-4 rounded-2xl font-black text-xs hover:bg-green-500 transition-all uppercase">Oper ke Project Board</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {/* MODAL CONVERT TO TICKET */}
            {showConvertModal && convertItem && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-110">
                    <div className="bg-white rounded-4xl p-8 max-w-lg w-full shadow-2xl border border-gray-100 text-black">
                        <h2 className="text-2xl font-black mb-1">Konversi ke Tiket 🎫</h2>
                        <p className="text-gray-400 text-[10px] mb-6 uppercase tracking-widest font-bold">Buat Tiket dari Pesan Inbox</p>

                        {/* Info pengirim */}
                        <div className="bg-gray-50 rounded-2xl p-4 mb-5 border border-gray-100">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Dari</p>
                            <p className="text-sm font-bold text-gray-800">{convertItem.nama}</p>
                            <p className="text-[11px] text-gray-400">{convertItem.email || convertItem.whatsapp}</p>
                            <div className="mt-2 pt-2 border-t border-gray-200">
                                <p className="text-xs text-gray-600 italic line-clamp-2">"{convertItem.pesan}"</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            {/* Judul Tiket */}
                            <div>
                                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Judul Tiket</label>
                                <input
                                    type="text"
                                    className="w-full bg-gray-50 border-2 border-transparent focus:border-black p-4 rounded-2xl outline-none text-sm font-bold mt-1 transition-all"
                                    placeholder="Contoh: Pertanyaan mengenai layanan..."
                                    value={convertForm.subject}
                                    onChange={(e) => setConvertForm({ ...convertForm, subject: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-3 gap-3">

                                {/* Prioritas */}
                                <div>
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Prioritas</label>
                                    <select
                                        value={convertForm.priority}
                                        onChange={(e) => setConvertForm({ ...convertForm, priority: e.target.value })}
                                        className="w-full bg-gray-50 border-2 border-transparent focus:border-black p-3 rounded-2xl outline-none text-xs font-bold mt-1 transition-all cursor-pointer"
                                    >
                                        <option value="LOW">Low</option>
                                        <option value="MEDIUM">Medium</option>
                                        <option value="HIGH">High (Urgent)</option>
                                    </select>
                                </div>

                                {/* Kategori */}
                                <div>
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Kategori</label>
                                    <select
                                        value={convertForm.category}
                                        onChange={(e) => setConvertForm({ ...convertForm, category: e.target.value })}
                                        className="w-full bg-gray-50 border-2 border-transparent focus:border-black p-3 rounded-2xl outline-none text-xs font-bold mt-1 transition-all cursor-pointer"
                                    >
                                        <option value="General">General</option>
                                        <option value="Technical">Technical</option>
                                        <option value="Billing">Billing</option>
                                        <option value="Bug">Bug Report</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex gap-4 pt-2">
                                <button
                                    onClick={() => { setShowConvertModal(false); setConvertItem(null); }}
                                    disabled={isConverting}
                                    className="flex-1 font-bold text-gray-400 text-xs uppercase disabled:opacity-50"
                                >
                                    BATAL
                                </button>
                                <button
                                    onClick={submitConvertToTicket}
                                    disabled={isConverting}
                                    className="flex-1 bg-black text-white py-4 rounded-2xl font-black text-xs hover:bg-purple-600 transition-all uppercase disabled:opacity-50"
                                >
                                    {isConverting ? 'Membuat...' : 'Buat Tiket'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/*MODAL CHAT CLIENT*/}
            {showClientChat && selectedInboxContact && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl h-[80vh] flex flex-col overflow-hidden">
                        {/* Header */}
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50 shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-black text-gray-600 text-sm">
                                    {selectedInboxContact.nama?.charAt(0)?.toUpperCase() || '?'}
                                </div>
                                <div>
                                    <div className="font-black text-gray-900 text-sm">{selectedInboxContact.nama}</div>
                                    <div className="text-[11px] text-gray-400">{selectedInboxContact.email}</div>
                                </div>
                            </div>
                            <button
                                onClick={() => { setShowClientChat(false); setSelectedInboxContact(null); setInboxMessages([]); setInboxReply(''); }}
                                className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-all"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>
                        </div>
                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4 bg-[#f9f9fb]">
                            {selectedInboxContact.pesan && (
                                <div className="flex justify-start gap-3">
                                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-black text-gray-500 shrink-0">
                                        {selectedInboxContact.nama?.charAt(0)?.toUpperCase()}
                                    </div>
                                    <div>
                                        <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-gray-100 max-w-md">
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Pesan Awal</p>
                                            <p className="text-sm text-gray-700 leading-relaxed">{selectedInboxContact.pesan}</p>
                                        </div>
                                        <p className="text-[10px] text-gray-300 mt-1 ml-1">
                                            {new Date(selectedInboxContact.created_at).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </div>
                            )}
                            {inboxMessages.map((msg) => (
                                <div key={msg.id} className={`flex gap-3 ${msg.sender_role === 'ADMIN' ? 'justify-end' : 'justify-start'}`}>
                                    {msg.sender_role !== 'ADMIN' && (
                                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-black text-gray-500 shrink-0">
                                            {selectedInboxContact.nama?.charAt(0)?.toUpperCase()}
                                        </div>
                                    )}
                                    <div className={`flex flex-col ${msg.sender_role === 'ADMIN' ? 'items-end' : 'items-start'}`}>
                                        <div className={`rounded-2xl px-4 py-3 max-w-md shadow-sm ${msg.sender_role === 'ADMIN' ? 'bg-[#1d1d1f] text-white rounded-tr-sm' : 'bg-white text-gray-800 rounded-tl-sm border border-gray-100'}`}>
                                            <p className="text-sm leading-relaxed">{msg.message}</p>
                                        </div>
                                        <p className="text-[10px] text-gray-300 mt-1 mx-1">
                                            {new Date(msg.created_at).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                    {msg.sender_role === 'ADMIN' && (
                                        <div className="w-8 h-8 rounded-full bg-[#1d1d1f] flex items-center justify-center text-xs font-black text-yellow-400 shrink-0">A</div>
                                    )}
                                </div>
                            ))}
                            {inboxMessages.length === 0 && !selectedInboxContact.pesan && (
                                <div className="flex items-center justify-center h-full text-gray-300 text-sm">Belum ada pesan</div>
                            )}
                            <div ref={clientChatBottomRef} />
                        </div>
                        {/* Input */}
                        <div className="px-6 py-4 border-t border-gray-100 bg-white shrink-0">
                            <div className="flex gap-3 items-center">
                                <input
                                    type="text"
                                    value={inboxReply}
                                    onChange={(e) => setInboxReply(e.target.value)}
                                    onKeyDown={(e) => { if (e.key === 'Enter') sendInboxMessage(); }}
                                    placeholder="Ketik balasan... (Enter untuk kirim)"
                                    className="flex-1 bg-gray-50 border border-gray-200 rounded-2xl px-5 py-3 text-sm outline-none focus:border-black transition-all font-medium"
                                    disabled={isSendingInbox}
                                />
                                <button
                                    onClick={sendInboxMessage}
                                    disabled={isSendingInbox || !inboxReply.trim()}
                                    className="bg-[#1d1d1f] text-white px-6 py-3 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-yellow-500 hover:text-black transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0 flex items-center gap-2"
                                >
                                    {isSendingInbox ? (
                                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                    ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                                    )}
                                    Kirim
                                </button>
                            </div>
                            <p className="text-[10px] text-gray-300 mt-2 ml-1">Balasan akan dikirim via email ke {selectedInboxContact.email}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

