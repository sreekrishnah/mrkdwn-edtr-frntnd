import React, { useEffect, useRef } from "react";
import { 
  ArrowLeft, Search, Bell, HelpCircle, User, Share, Star, StarOff, Keyboard,
} from "lucide-react";
import useIsMobile from "@/app/hooks/useIsMobile";

// EditorHeader Component
const EditorHeader = ({ 
  title, 
  setTitle, 
  isEditingTitle, 
  setIsEditingTitle, 
  isSaved, 
  lastSaved, 
  onBack, 
  isStarred, 
  setIsStarred, 
  onShare, 
  showToolbar, 
  setShowToolbar, 
  collaborators = [],
}) => {
  const titleInputRef = useRef(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [isEditingTitle]);

  const handleTitleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === "Escape") {
      setIsEditingTitle(false);
    }
  };

  const formatLastSaved = (date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    if (diffInMinutes < 1) return isMobile ? "Just now" : "Just now";
    if (diffInMinutes === 1) return isMobile ? "1 min ago" : "1 minute ago";
    if (diffInMinutes < 60) return isMobile ? `${diffInMinutes}m ago` : `${diffInMinutes} minutes ago`;
    const hours = date.getHours();
    const minutes = date.getMinutes();
    return `${hours}:${minutes < 10 ? '0' + minutes : minutes}`;
  };

  if (isMobile) {
    return (
      <div className="bg-white border-b shadow-sm w-full">
        <div className="flex items-center justify-between px-1 py-1 w-full">
          {/* Back button (15%) */}
          <div className="w-[15%] flex justify-start pl-1">
            <button onClick={onBack} className="p-1.5 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0">
              <ArrowLeft size={18} />
            </button>
          </div>
          
          {/* Name (55%) */}
          <div className="w-[55%] flex justify-center px-1">
            {!isEditingTitle ? (
              <h1 className="text-sm font-bold text-gray-800 truncate cursor-pointer hover:bg-gray-100 px-1 py-1 rounded transition-colors text-center w-full"
                  onClick={() => setIsEditingTitle(true)}>
                {title}
              </h1>
            ) : (
              <input
                ref={titleInputRef}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={handleTitleKeyDown}
                onBlur={() => setIsEditingTitle(false)}
                className="w-full text-sm px-1 py-1 outline-none border-2 border-indigo-500 rounded text-center font-bold"
              />
            )}
          </div>
          
          {/* Menu Icon (15%) */}
          <div className="w-[15%] flex justify-center">
            {setShowToolbar && (
              <button 
                onClick={() => setShowToolbar(!showToolbar)} 
                className={`p-1.5 rounded-full transition-colors flex-shrink-0 ${showToolbar ? 'bg-indigo-50 text-indigo-600' : 'hover:bg-gray-100 text-gray-600'}`}
                title="Toggle formatting toolbar"
              >
                <Keyboard size={18} />
              </button>
            )}
          </div>

          {/* Fav Icon (15%) */}
          <div className="w-[15%] flex justify-end pr-1">
            <button onClick={() => setIsStarred(!isStarred)} className="p-1.5 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0">
              {isStarred ? (
                <Star size={16} className="text-yellow-500 fill-current" />
              ) : (
                <StarOff size={16} className="text-gray-400" />
              )}
            </button>
          </div>
        </div>
        {/* <div className="px-3 py-1 flex items-center justify-between text-xs text-gray-500 border-t">
          <span className="flex items-center">
            <div className={`w-1.5 h-1.5 rounded-full mr-2 ${isSaved ? 'bg-green-500' : 'bg-orange-500'}`}></div>
            {isSaved ? `Saved ${formatLastSaved(lastSaved)}` : "Saving..."}
          </span>
        </div> */}
      </div>
    );
  }

  return (
    <div className="w-full bg-white border-b shadow-sm px-4 py-2 flex items-center justify-between text-sm space-x-2">
      <div className="flex items-center space-x-3">
        <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full text-gray-600 transition-colors" title="Back">
          <ArrowLeft size={18} />
        </button>
        {!isEditingTitle ? (
          <h1 className="text-gray-800 font-medium px-2 py-1 rounded hover:bg-gray-100 cursor-pointer transition-colors"
              onClick={() => setIsEditingTitle(true)}>
            {title}
          </h1>
        ) : (
          <input
            ref={titleInputRef}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={handleTitleKeyDown}
            onBlur={() => setIsEditingTitle(false)}
            className="text-gray-800 text-sm px-2 py-1 border border-blue-500 rounded outline-none"
          />
        )}
        <button onClick={() => setIsStarred(!isStarred)} className="text-gray-500 hover:text-yellow-500 transition-colors"
                title={isStarred ? "Unstar" : "Star"}>
          {isStarred ? (
            <Star size={16} className="fill-yellow-400 text-yellow-400" />
          ) : (
            <StarOff size={16} />
          )}
        </button>
        <span className="text-gray-400 text-xs">
          {isSaved ? `Saved ${formatLastSaved(lastSaved)}` : "Saving..."}
        </span>
      </div>
      <div className="flex items-center space-x-2">
        <button onClick={onShare} className="px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center space-x-1 text-sm transition-colors font-medium">
          <Share size={14} />
          <span>Share</span>
        </button>
      </div>
    </div>
  );
};

export default EditorHeader;