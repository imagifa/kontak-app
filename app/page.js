"use client";
import { useState, useEffect } from "react";
import Papa from "papaparse";

export default function Home() {
  const [contacts, setContacts] = useState([]);
  const [search, setSearch] = useState("");
  
  const [isAdmin, setIsAdmin] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedContact, setSelectedContact] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "", lastName: "", phone: "", email: "", organization: "", title: "", pin: ""
  });
  const [pinInput, setPinInput] = useState("");

  // Ambil Data CSV
  useEffect(() => {
    const url = `${process.env.NEXT_PUBLIC_SHEET_CSV_URL}&t=${new Date().getTime()}`;
    fetch(url, { cache: "no-store" })
      .then((res) => res.text())
      .then((csvData) => {
        Papa.parse(csvData, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => setContacts(results.data),
        });
      });
  }, []);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (pinInput === "123456") {
      setIsAdmin(true); setShowLoginModal(false); setPinInput("");
    } else alert("PIN Salah!");
  };

  const handleAdminToggle = () => {
    if (isAdmin) setIsAdmin(false); else setShowLoginModal(true);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault(); setIsLoading(true);
    try {
      await fetch(process.env.NEXT_PUBLIC_APPS_SCRIPT_URL, {
        method: "POST", mode: "no-cors", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, action: "add" }),
      });
      alert("Terkirim! Tunggu bbrp menit dan refresh.");
      setShowAddModal(false); setFormData({ firstName: "", lastName: "", phone: "", email: "", organization: "", title: "", pin: "" });
    } catch (error) { alert("Gagal."); } finally { setIsLoading(false); }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault(); setIsLoading(true);
    try {
      await fetch(process.env.NEXT_PUBLIC_APPS_SCRIPT_URL, {
        method: "POST", mode: "no-cors", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData, action: "edit", oldFirstName: selectedContact["First Name"], oldPhone: selectedContact["Phone 1 - Value"]
        }),
      });
      alert("Perubahan terkirim! Tunggu bbrp menit dan refresh.");
      setShowEditModal(false); setSelectedContact(null);
      setFormData({ firstName: "", lastName: "", phone: "", email: "", organization: "", title: "", pin: "" });
    } catch (error) { alert("Gagal mengedit."); } finally { setIsLoading(false); }
  };

  const handleDelete = async () => {
    const confirmDelete = confirm(`Hapus ${selectedContact["First Name"]}?`);
    if (!confirmDelete) return;
    const pinConfirm = prompt("Masukkan PIN Admin:");
    if (!pinConfirm) return;
    setIsLoading(true);
    try {
      await fetch(process.env.NEXT_PUBLIC_APPS_SCRIPT_URL, {
        method: "POST", mode: "no-cors", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete", pin: pinConfirm, firstName: selectedContact["First Name"], phone: selectedContact["Phone 1 - Value"] }),
      });
      alert("Perintah hapus terkirim!"); setSelectedContact(null);
    } catch (error) { alert("Gagal hapus."); } finally { setIsLoading(false); }
  };

  // Status apakah user sedang mencari
  const isSearching = search.trim().length > 0;

  const filteredContacts = contacts.filter((c) => {
    if (!isSearching) return false; // Jangan filter jika belum mencari
    const term = search.toLowerCase();
    const fullName = `${c["First Name"] || ""} ${c["Last Name"] || ""}`.toLowerCase();
    const phone = c["Phone 1 - Value"] || "";
    const email = (c["E-mail 1 - Value"] || "").toLowerCase();
    const org = (c["Organization Name"] || "").toLowerCase();
    return fullName.includes(term) || phone.includes(term) || email.includes(term) || org.includes(term);
  });

  const openEditModal = () => {
    setFormData({
      firstName: selectedContact["First Name"] || "", lastName: selectedContact["Last Name"] || "",
      phone: selectedContact["Phone 1 - Value"] || "", email: selectedContact["E-mail 1 - Value"] || "",
      organization: selectedContact["Organization Name"] || "", title: selectedContact["Organization Title"] || "", pin: "" 
    });
    setShowEditModal(true);
  };

  return (
    <div className={isDarkMode ? "dark" : ""}>
      <main className="max-w-md mx-auto min-h-screen bg-[#F8FAFC] dark:bg-slate-900 pb-24 relative font-sans transition-colors duration-300 flex flex-col">
        
        {/* 🟢 TOMBOL KONTROL DI POJOK KANAN ATAS (Mengambang) */}
        <div className="absolute top-5 right-5 flex gap-2 z-20">
          <button onClick={() => setIsDarkMode(!isDarkMode)} className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 text-gray-600 dark:text-yellow-400 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-slate-700 shadow-sm border border-gray-100 dark:border-slate-700 transition-all">
            {isDarkMode ? "☀️" : "🌙"}
          </button>
          <button onClick={handleAdminToggle} className={`px-3 py-1.5 rounded-full text-[11px] font-bold shadow-sm border ${isAdmin ? "bg-green-100 border-green-200 text-green-700 dark:bg-green-900/40 dark:border-green-800/50 dark:text-green-400" : "bg-white border-gray-100 text-gray-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300"}`}>
            {isAdmin ? "🔓 Admin" : "🔒 Login"}
          </button>
        </div>

        {/* 🟢 AREA PENCARIAN ALA GOOGLE (Tengah -> Atas) */}
        <div className={`w-full px-6 flex flex-col transition-all duration-500 ease-in-out z-10 ${isSearching ? "pt-8 pb-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 border-b dark:border-slate-800" : "flex-1 justify-center -mt-20"}`}>
          
          <h1 className={`font-extrabold text-blue-600 dark:text-blue-500 text-center transition-all duration-500 tracking-tight ${isSearching ? "text-2xl mb-4" : "text-5xl mb-8"}`}>
            Imagifa contacts
          </h1>
          
          <div className="relative max-w-sm w-full mx-auto">
            <span className="absolute left-4 top-4 opacity-40 text-gray-500 dark:text-gray-300">🔍</span>
            <input 
              type="text" 
              placeholder="Cari nama, HP, instansi..." 
              className={`w-full bg-white dark:bg-slate-800 p-4 pl-11 rounded-full border border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400 transition-all duration-300 ${isSearching ? "shadow-sm" : "shadow-lg hover:shadow-xl dark:shadow-blue-900/20"}`} 
              onChange={(e) => setSearch(e.target.value)} 
            />
          </div>
        </div>

        {/* 🟢 HASIL PENCARIAN (Hanya muncul jika sedang mencari) */}
        <div className={`w-full px-4 transition-all duration-500 ${isSearching ? "opacity-100 mt-4 translate-y-0" : "opacity-0 hidden translate-y-4"}`}>
          <div className="space-y-3">
            {filteredContacts.length > 0 ? filteredContacts.map((c, i) => (
              <div key={i} onClick={() => setSelectedContact(c)} className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center gap-4 cursor-pointer hover:border-blue-300 dark:hover:border-blue-500 hover:shadow-md transition-all active:scale-[0.98]">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-700 text-white rounded-full flex items-center justify-center font-bold text-xl shrink-0 shadow-inner">
                  {c["First Name"]?.charAt(0) || "?"}
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="font-bold text-gray-900 dark:text-white truncate">{c["First Name"]} {c["Last Name"]}</p>
                  <p className="text-sm text-gray-500 dark:text-slate-400">{c["Phone 1 - Value"] || "-"}</p>
                </div>
              </div>
            )) : (
              <div className="text-center py-10">
                <p className="text-4xl mb-3">🕵️‍♂️</p>
                <p className="text-gray-500 dark:text-slate-400 font-medium">Wah, kontaknya tidak ditemukan...</p>
              </div>
            )}
          </div>
        </div>

        {/* FAB TAMBAH */}
        {isAdmin && (
          <button onClick={() => setShowAddModal(true)} className="fixed bottom-6 right-6 w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg shadow-blue-300 dark:shadow-blue-900 text-3xl pb-1 flex items-center justify-center hover:bg-blue-700 hover:scale-110 transition-all active:scale-90 z-30">
            +
          </button>
        )}

        {/* --- MODAL LOGIN, DETAIL, EDIT/TAMBAH TETAP SAMA SEPERTI SEBELUMNYA --- */}
        {/* MODAL LOGIN */}
        {showLoginModal && (
          <div className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm flex justify-center items-center p-4 z-50">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl w-full max-w-xs text-center border dark:border-slate-700 shadow-2xl animate-in zoom-in-95">
              <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">Akses Admin</h2>
              <form onSubmit={handleLoginSubmit} className="space-y-3">
                <input type="password" autoFocus placeholder="• • • • • •" className="w-full p-3 text-center tracking-widest text-lg bg-gray-50 dark:bg-slate-700 border dark:border-slate-600 text-gray-900 dark:text-white rounded-xl outline-none focus:ring-2 focus:ring-blue-500" onChange={(e) => setPinInput(e.target.value)} />
                <div className="flex gap-2 pt-2">
                  <button type="button" onClick={() => setShowLoginModal(false)} className="flex-1 p-3 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 rounded-xl font-bold">Batal</button>
                  <button type="submit" className="flex-1 p-3 bg-blue-600 text-white rounded-xl font-bold">Masuk</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL DETAIL KONTAK */}
        {selectedContact && !showEditModal && (
          <div className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm flex justify-center items-end sm:items-center p-4 z-40">
            <div className="bg-white dark:bg-slate-800 w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl border dark:border-slate-700 relative animate-in slide-in-from-bottom-10 sm:zoom-in-95">
              <div className="bg-gray-50 dark:bg-slate-800/50 p-6 flex flex-col items-center text-center border-b dark:border-slate-700 relative">
                <button onClick={() => setSelectedContact(null)} className="absolute top-4 right-4 text-gray-400 p-2 text-xl">&times;</button>
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-700 text-white rounded-full flex items-center justify-center font-bold text-4xl mb-3 shadow-lg shadow-blue-200 dark:shadow-blue-900/50">
                  {selectedContact["First Name"]?.charAt(0) || "?"}
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedContact["First Name"]} {selectedContact["Last Name"]}</h2>
                {selectedContact["Organization Name"] && (
                  <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 mt-1">🏢 {selectedContact["Organization Name"]} {selectedContact["Organization Title"] && ` - ${selectedContact["Organization Title"]}`}</p>
                )}
              </div>
              
              <div className="p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-[10px] text-gray-500 dark:text-slate-400 font-bold uppercase tracking-wider">Telepon</p>
                    <p className="font-medium text-gray-900 dark:text-white">{selectedContact["Phone 1 - Value"] || "-"}</p>
                  </div>
                  {selectedContact["Phone 1 - Value"] && (
                    <div className="flex gap-2">
                      <a href={`tel:${selectedContact["Phone 1 - Value"]}`} className="w-10 h-10 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center">📞</a>
                      <a href={`https://wa.me/${selectedContact["Phone 1 - Value"].replace(/\D/g,'')}`} target="_blank" rel="noreferrer" className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center font-bold">WA</a>
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center pt-3 border-t dark:border-slate-700">
                  <div className="truncate pr-4">
                    <p className="text-[10px] text-gray-500 dark:text-slate-400 font-bold uppercase tracking-wider">Email</p>
                    <p className="font-medium text-gray-900 dark:text-white truncate">{selectedContact["E-mail 1 - Value"] || "-"}</p>
                  </div>
                  {selectedContact["E-mail 1 - Value"] && (
                    <a href={`mailto:${selectedContact["E-mail 1 - Value"]}`} className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center shrink-0">✉️</a>
                  )}
                </div>

                {isAdmin && (
                  <div className="flex gap-2 pt-4 border-t dark:border-slate-700 mt-4">
                    <button onClick={openEditModal} className="flex-1 p-2 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 rounded-xl font-bold text-sm border border-yellow-100 dark:border-yellow-900/50 hover:bg-yellow-100 dark:hover:bg-yellow-900/40">
                      ✏️ Edit
                    </button>
                    <button onClick={handleDelete} disabled={isLoading} className="flex-1 p-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl font-bold text-sm border border-red-100 dark:border-red-900/50 hover:bg-red-100 dark:hover:bg-red-900/40 disabled:opacity-50">
                      {isLoading ? "Proses..." : "🗑️ Hapus"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* MODAL FORM TAMBAH / EDIT DATA */}
        {(showAddModal || showEditModal) && (
          <div className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm flex justify-center items-center p-4 z-50">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl w-full max-w-sm border dark:border-slate-700 shadow-2xl animate-in zoom-in-95">
              <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">
                {showEditModal ? "Edit Kontak" : "Tambah Kontak Baru"}
              </h2>
              <form onSubmit={showEditModal ? handleEditSubmit : handleAddSubmit} className="space-y-3">
                <div className="flex gap-2">
                  <input required placeholder="Nama Depan" value={formData.firstName} className="w-1/2 p-3 bg-gray-50 dark:bg-slate-700 border dark:border-slate-600 text-gray-900 dark:text-white rounded-xl outline-none focus:ring-2 focus:ring-blue-500" onChange={(e) => setFormData({...formData, firstName: e.target.value})} />
                  <input placeholder="Belakang" value={formData.lastName} className="w-1/2 p-3 bg-gray-50 dark:bg-slate-700 border dark:border-slate-600 text-gray-900 dark:text-white rounded-xl outline-none focus:ring-2 focus:ring-blue-500" onChange={(e) => setFormData({...formData, lastName: e.target.value})} />
                </div>
                <input required placeholder="Nomor HP" value={formData.phone} className="w-full p-3 bg-gray-50 dark:bg-slate-700 border dark:border-slate-600 text-gray-900 dark:text-white rounded-xl outline-none focus:ring-2 focus:ring-blue-500" onChange={(e) => setFormData({...formData, phone: e.target.value})} />
                <input placeholder="Email" type="email" value={formData.email} className="w-full p-3 bg-gray-50 dark:bg-slate-700 border dark:border-slate-600 text-gray-900 dark:text-white rounded-xl outline-none focus:ring-2 focus:ring-blue-500" onChange={(e) => setFormData({...formData, email: e.target.value})} />
                <input placeholder="Nama Perusahaan" value={formData.organization} className="w-full p-3 bg-gray-50 dark:bg-slate-700 border dark:border-slate-600 text-gray-900 dark:text-white rounded-xl outline-none focus:ring-2 focus:ring-blue-500" onChange={(e) => setFormData({...formData, organization: e.target.value})} />
                <input placeholder="Jabatan (Opsional)" value={formData.title} className="w-full p-3 bg-gray-50 dark:bg-slate-700 border dark:border-slate-600 text-gray-900 dark:text-white rounded-xl outline-none focus:ring-2 focus:ring-blue-500" onChange={(e) => setFormData({...formData, title: e.target.value})} />
                <input required placeholder="PIN Admin (123456)" type="password" value={formData.pin} className="w-full p-3 border dark:border-red-900/50 rounded-xl bg-red-50 dark:bg-red-900/20 text-gray-900 dark:text-white focus:ring-2 focus:ring-red-400 outline-none" onChange={(e) => setFormData({...formData, pin: e.target.value})} />
                
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => { setShowAddModal(false); setShowEditModal(false); }} className="flex-1 p-3 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 rounded-xl font-bold">Batal</button>
                  <button type="submit" disabled={isLoading} className="flex-1 p-3 bg-blue-600 text-white rounded-xl font-bold disabled:opacity-50">
                    {isLoading ? "Proses..." : "Simpan"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}