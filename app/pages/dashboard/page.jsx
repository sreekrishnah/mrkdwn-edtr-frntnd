"use client";
import { useState, useEffect, useRef } from "react";
import { Plus, FileText, Clock, Share2, MoreHorizontal, Edit3, Trash2, TrendingUp, Users, Target, Zap, Activity, Calendar, Search, ChartNoAxesCombined, BarChart3, PieChart, ArrowUpRight, CheckCircle2, X, Grid3X3, List, Copy, Download, Archive, Star, Eye, ExternalLink, Settings, Bookmark, HardDrive, Wifi } from "lucide-react";
import { useRouter } from "next/navigation";
import { createAndUploadFile, getFiles, RenameFile, DeleteFile } from "@/app/api/files.service";
import { getUsername, getuserKey } from "@/app/utils/getUsername";
import markdownText from "@/app/utils/data/markdownText";
import toast from "react-hot-toast";
import SpinLoader from "@/app/components/Loader/SpinLoader";
import usePageLoaded from "@/app/hooks/usePageLoaded";

export default function Dashboard() {
  const router = useRouter();
  const userKey = getuserKey();
  const user = getUsername();
  const isLoaded = usePageLoaded();
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [activeAction, setActiveAction] = useState({ type: null, boardId: null, data: "" });
  
  const [stats, setStats] = useState({
    total: 0,
    recent: 0,
    storage: 0
  });
  
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (isLoaded) {
      fetchBoards();
    }
  }, [isLoaded]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchBoards = async () => {
    setLoading(true);
    try {
      const res = await getFiles(userKey);
      if (res.status === 200 && res.data && res.data.files) {
        setBoards(res.data.files);
        updateStats(res.data.files);
      } else {
        throw new Error("Invalid response format");
      }
    } catch (err) {
      console.error("Failed to fetch boards:", err);
      toast.error("Failed to load documents");
      setBoards([]);
    } finally {
      setLoading(false);
    }
  };

  const updateStats = (boardsData) => {
    const now = new Date();
    const recentBoards = boardsData.filter(board => {
      const uploadDate = new Date(board.uploadedAt);
      const daysDiff = (now - uploadDate) / (1000 * 60 * 60 * 24);
      return daysDiff <= 7;
    });

    setStats({
      total: boardsData.length,
      recent: recentBoards.length,
      storage: (boardsData.length * 14.3).toFixed(1) // Simulated KB estimate
    });
  };

  const handleCreateBoard = async () => {
    setCreateLoading(true);
    try {
      if (!userKey) throw new Error("User key not found");

      const blob = new Blob([markdownText], { type: "text/markdown" });
      const file = new File([blob], "New Document.md", { type: "text/markdown" });
      const formData = new FormData();
      formData.append("file", file);
      formData.append("userKey", userKey);

      const res = await createAndUploadFile(formData);
      if (res && res.status === 200 && res.data?.file?.id) {
        toast.success("Document created!");
        router.push(`/pages/board/${res.data.file.id}`);
      } else {
        throw new Error("Creation failed");
      }
    } catch (error) {
      toast.error(`Create failed: ${error.message}`);
    } finally {
      setCreateLoading(false);
    }
  };

  const executeAction = async (type, boardId, data = "") => {
    if (!boardId) return;
    setLoading(true);
    try {
      switch (type) {
        case "rename":
          if (!data.trim()) {
            toast.error("Valid name required");
            setLoading(false);
            return;
          }
          const renameRes = await RenameFile({ fileId: boardId, newFileName: data.trim() });
          if (renameRes?.status === 200) {
            toast.success(`Renamed to ${data.trim()}`);
            await fetchBoards();
          } else throw new Error("Rename failed");
          break;

        case "delete":
          const deleteRes = await DeleteFile({fileId: boardId, userKey});
          if (deleteRes?.status === 200) {
            toast.success("Document deleted");
            await fetchBoards();
          } else throw new Error("Delete failed");
          break;

        case "duplicate":
        case "archive":
          toast.info(`${type.charAt(0).toUpperCase() + type.slice(1)} coming soon!`);
          break;
      }
      setActiveAction({ type: null, boardId: null, data: "" });
    } catch (error) {
      toast.error(`Action failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleBoardClick = (boardId) => {
    if (activeDropdown === null) {
      router.push(`/pages/board/${boardId}`);
    }
  };

  const handleMenuClick = (e, boardId) => {
    e.stopPropagation();
    setActiveDropdown(activeDropdown === boardId ? null : boardId);
  };

  const filteredBoards = boards.filter(board => 
    board.fileName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (isoString) => {
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(isoString));
  };

  const StatCard = ({ icon: Icon, title, value, subtitle, iconColor, badgeBg, badgeText, badgeBorder, shadowClass }) => (
    <div className="relative overflow-hidden bg-white/40 backdrop-blur-xl border border-white/60 rounded-[2rem] p-6 hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:bg-white/60 transition-all duration-300 group">
      <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full ${shadowClass} opacity-20 group-hover:opacity-40 transition-opacity duration-300 blur-2xl`}></div>
      <div className="flex justify-between items-start mb-6">
        <div className={`p-3.5 rounded-2xl bg-white/80 backdrop-blur-md shadow-sm border border-white/50 ${iconColor}`}>
          <Icon size={22} strokeWidth={2.5} />
        </div>
        <div className={`px-3 py-1 ${badgeBg} backdrop-blur-md ${badgeText} text-xs font-bold tracking-wide rounded-full border ${badgeBorder}`}>
          {subtitle}
        </div>
      </div>
      <div>
        <h3 className="text-3xl font-extrabold bg-gradient-to-br from-gray-900 to-gray-700 bg-clip-text text-transparent mb-1">
          {value}
        </h3>
        <p className="text-gray-500 font-semibold tracking-wide text-sm">{title}</p>
      </div>
    </div>
  );

  const DropdownMenu = ({ board, isOpen }) => {
    if (!isOpen) return null;
    return (
      <div
        ref={dropdownRef}
        className="absolute right-0 top-10 bg-white/95 backdrop-blur-2xl rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.1)] border border-gray-100 py-1.5 w-52 z-[100] overflow-hidden animate-in fade-in zoom-in-95 duration-200"
      >
        <button onClick={(e) => { e.stopPropagation(); setActiveDropdown(null); setActiveAction({ type: "rename", boardId: board.driveFileId, data: board.fileName.replace('.md', '') }); }} className="w-full px-4 py-2 hover:bg-gray-50 flex items-center gap-3 text-gray-700 text-sm font-medium transition-all">
          <Edit3 size={15} className="text-gray-400 group-hover:text-amber-500" />
          Rename
        </button>
        <button onClick={(e) => { e.stopPropagation(); setActiveDropdown(null); executeAction("duplicate", board.driveFileId); }} className="w-full px-4 py-2 hover:bg-gray-50 flex items-center gap-3 text-gray-700 text-sm font-medium transition-all">
          <Copy size={15} className="text-gray-400 group-hover:text-emerald-500" />
          Duplicate
        </button>
        <button onClick={(e) => { e.stopPropagation(); setActiveDropdown(null); window.open(`/pages/board/${board.driveFileId}`, '_blank'); }} className="w-full px-4 py-2 hover:bg-gray-50 flex items-center gap-3 text-gray-700 text-sm font-medium transition-all">
          <ExternalLink size={15} className="text-gray-400 group-hover:text-blue-500" />
          Open
        </button>
        <div className="border-t border-gray-100 my-1">
          <button onClick={(e) => { e.stopPropagation(); setActiveDropdown(null); setActiveAction({ type: "delete", boardId: board.driveFileId, data: "" }); }} className="w-full px-4 py-2 hover:bg-red-50 flex items-center gap-3 text-red-600 text-sm font-semibold transition-all">
            <Trash2 size={15} />
            Delete
          </button>
        </div>
      </div>
    );
  };

  const BoardCard = ({ board }) => (
    <div className="group bg-white/40 backdrop-blur-xl rounded-[1.5rem] border border-white/60 hover:shadow-xl hover:bg-white/60 transition-all duration-300 cursor-pointer relative flex flex-col h-[180px]">
      <div onClick={() => handleBoardClick(board.driveFileId)} className="flex-1 flex flex-col p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-200/40 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
            <FileText size={18} className="text-white" />
          </div>
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button 
              onClick={(e) => handleMenuClick(e, board.driveFileId)}
              className="p-1.5 hover:bg-white/80 rounded-full transition-colors duration-200 text-gray-400 hover:text-gray-800 backdrop-blur-md"
            >
              <MoreHorizontal size={18} />
            </button>
            <DropdownMenu board={board} isOpen={activeDropdown === board.driveFileId} />
          </div>
        </div>
        
        <h3 className="text-[15px] font-bold text-gray-800 mb-1 truncate tracking-tight pr-2">
          {board.fileName.replace('.md', '')}
        </h3>
        
        <div className="mt-auto pt-3 flex items-center justify-between border-t border-gray-200/30">
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-500 bg-white/40 px-2.5 py-1 rounded-full border border-white/50">
            <Clock size={12} />
            <span>{formatDate(board.uploadedAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );

  const BoardListItem = ({ board }) => (
    <div className="group bg-white/30 backdrop-blur-xl rounded-2xl border border-white/40 hover:shadow-lg hover:bg-white/50 transition-all duration-300 cursor-pointer p-4 relative">
      <div onClick={() => handleBoardClick(board.driveFileId)} className="flex items-center justify-between">
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div className="p-3 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl shadow-md flex-shrink-0">
            <FileText size={18} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-gray-800 text-[15px] truncate tracking-tight">
              {board.fileName.replace('.md', '')}
            </h3>
            <div className="flex items-center gap-4 text-[11px] font-semibold text-gray-500 mt-1">
              <span className="flex items-center gap-1.5"><Clock size={14} /> {formatDate(board.uploadedAt)}</span>
              <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[9px] bg-indigo-50/50 px-1.5 py-0.5 rounded border border-indigo-100">Markdown</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          <div className="relative">
            <button 
              onClick={(e) => handleMenuClick(e, board.driveFileId)}
              className="p-2.5 hover:bg-white/80 rounded-full transition-colors duration-200 text-gray-400 hover:text-gray-800"
            >
              <MoreHorizontal size={18} />
            </button>
            <DropdownMenu board={board} isOpen={activeDropdown === board.driveFileId} />
          </div>
        </div>
      </div>
    </div>
  );

  const ActionModal = ({ isOpen, onClose, onConfirm, title, children, confirmText, confirmColor }) => {
    if (!isOpen) return null;
    return (
      <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-md flex items-center justify-center z-[100] animate-in fade-in duration-200 p-4">
        <div className="bg-white/90 backdrop-blur-xl rounded-[2rem] shadow-2xl border border-white/50 p-7 w-full max-w-md animate-in zoom-in-95 duration-300">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">{title}</h3>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <X size={20} className="text-gray-500" />
            </button>
          </div>
          {children}
          <div className="flex gap-4 mt-8">
            <button onClick={onClose} className="flex-1 py-3.5 px-4 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl font-bold transition-all duration-200" disabled={loading}>
              Cancel
            </button>
            <button onClick={onConfirm} className={`flex-1 py-3.5 px-4 text-white ${confirmColor} hover:opacity-90 shadow-md rounded-xl font-bold transition-all duration-200 flex items-center justify-center gap-2`} disabled={loading}>
              {loading ? <div className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white" /> : <><CheckCircle2 size={18} /> {confirmText}</>}
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (!isLoaded || (loading && boards.length === 0)) return <div className="h-screen flex items-center justify-center bg-transparent"><SpinLoader /></div>;

  return (
    <div className="relative pt-6 sm:pt-0 pb-16">
      <div className="container mx-auto px-4 sm:px-8 pt-20 sm:pt-10 max-w-7xl">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 mt-2">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/40 backdrop-blur-md border border-white/60 text-indigo-700 text-[10px] font-black tracking-widest uppercase mb-3 shadow-sm">
              <Zap size={12} className="fill-indigo-600" />
              <span>Workspace nexus</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-gray-900 to-slate-800 bg-clip-text text-transparent tracking-tight">
              Welcome back, {user ? user.split(' ')[0] : 'Creator'}
            </h1>
            <p className="text-gray-500 mt-1.5 font-semibold text-sm">Organize and manage your digital artifacts</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex bg-white/50 backdrop-blur-xl rounded-2xl border border-white/60 p-1.5 shadow-sm">
              <button onClick={() => setViewMode("grid")} className={`p-3 rounded-[14px] transition-all duration-200 ${viewMode === "grid" ? "bg-white shadow-md text-indigo-600" : "text-gray-500 hover:text-gray-900 hover:bg-white/40"}`}><Grid3X3 size={20} /></button>
              <button onClick={() => setViewMode("list")} className={`p-3 rounded-[14px] transition-all duration-200 ${viewMode === "list" ? "bg-white shadow-md text-indigo-600" : "text-gray-500 hover:text-gray-900 hover:bg-white/40"}`}><List size={20} /></button>
            </div>
            <button
              onClick={handleCreateBoard}
              disabled={createLoading}
              className="px-7 py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-2xl font-bold shadow-lg shadow-indigo-200/50 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2.5 disabled:opacity-50"
            >
              {createLoading ? <div className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white" /> : <><Plus size={20} strokeWidth={2.5} /> New Document</>}
            </button>
          </div>
        </div>

        {/* Dynamic Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-12">
          <StatCard
            icon={FileText}
            title="Total Documents"
            value={stats.total}
            subtitle="Library"
            iconColor="text-blue-600"
            badgeBg="bg-blue-50/80"
            badgeText="text-blue-600"
            badgeBorder="border-blue-100"
            shadowClass="bg-blue-400"
          />
          <StatCard
            icon={Activity}
            title="Recent Edits"
            value={stats.recent}
            subtitle="This Week"
            iconColor="text-violet-600"
            badgeBg="bg-violet-50/80"
            badgeText="text-violet-600"
            badgeBorder="border-violet-100"
            shadowClass="bg-violet-400"
          />
          <StatCard
            icon={HardDrive}
            title="Storage Used"
            value={`${stats.storage} KB`}
            subtitle="Estimated"
            iconColor="text-emerald-600"
            badgeBg="bg-emerald-50/80"
            badgeText="text-emerald-600"
            badgeBorder="border-emerald-100"
            shadowClass="bg-emerald-400"
          />
          <StatCard
            icon={Wifi}
            title="Sync Status"
            value="Online"
            subtitle="Drive Live"
            iconColor="text-sky-600"
            badgeBg="bg-sky-50/80"
            badgeText="text-sky-600"
            badgeBorder="border-sky-100"
            shadowClass="bg-sky-400"
          />
        </div>

        {/* Global Search */}
        <div className="mb-10 relative max-w-xl group">
          <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
            <Search size={18} className="text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
          </div>
          <input
            type="text"
            placeholder="Search documents..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white/40 backdrop-blur-3xl border border-white/60 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 focus:bg-white/80 transition-all duration-300 text-gray-800 text-sm shadow-[0_4px_24px_0_rgba(0,0,0,0.03)] placeholder-gray-400 font-medium"
          />
        </div>

        {/* Document Render Area */}
        {viewMode === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-7">
            {filteredBoards.map((board) => (
              <BoardCard key={board.driveFileId} board={board} />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBoards.map((board) => (
              <BoardListItem key={board.driveFileId} board={board} />
            ))}
          </div>
        )}

        {filteredBoards.length === 0 && !loading && (
          <div className="text-center py-20 bg-white/30 backdrop-blur-xl border border-white/60 rounded-[3rem] mt-8 shadow-sm">
            <div className="text-indigo-200/50 mb-6 flex justify-center">
              <FileText size={80} strokeWidth={1} />
            </div>
            <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-700 to-gray-500 bg-clip-text text-transparent mb-2">Workspace Empty</h3>
            <p className="text-gray-500 font-medium text-lg">
              {searchTerm ? `No documents match "${searchTerm}"` : "Create your very first document above to get started."}
            </p>
          </div>
        )}

        {/* Modals */}
        <ActionModal
          isOpen={activeAction.type === "rename"}
          onClose={() => setActiveAction({ type: null, boardId: null, data: "" })}
          onConfirm={() => executeAction("rename", activeAction.boardId, activeAction.data)}
          title="Rename Document"
          confirmText="Save Name"
          confirmColor="bg-gradient-to-r from-indigo-500 to-blue-600"
        >
          <div className="bg-gray-50/50 p-2 rounded-2xl border border-gray-100">
            <input
              type="text"
              value={activeAction.data}
              onChange={(e) => setActiveAction(prev => ({ ...prev, data: e.target.value }))}
              className="w-full px-5 py-4 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 text-lg font-medium text-gray-800"
              placeholder="Enter new document title"
              autoFocus
              onKeyDown={(e) => { if (e.key === 'Enter') executeAction("rename", activeAction.boardId, activeAction.data); }}
            />
          </div>
        </ActionModal>

        <ActionModal
          isOpen={activeAction.type === "delete"}
          onClose={() => setActiveAction({ type: null, boardId: null, data: "" })}
          onConfirm={() => executeAction("delete", activeAction.boardId)}
          title="Delete Confirmation"
          confirmText="Yes, delete"
          confirmColor="bg-gradient-to-r from-red-500 to-rose-600"
        >
          <div className="text-gray-600">
            <p className="mb-5 text-[17px] leading-relaxed">
              Are you sure you want to delete this document? This action destroys the file on your synced drive.
            </p>
            <div className="bg-red-50/80 border border-red-100 rounded-xl p-4 flex gap-3">
              <div className="text-red-500 mt-0.5 font-bold">⚠️</div>
              <p className="text-red-800 text-sm font-semibold leading-snug">
                Data extraction and permanent deletion process will commence immediately.
              </p>
            </div>
          </div>
        </ActionModal>
      </div>
    </div>
  );
}