import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { LogOut, Plus, Users, Settings, Mail, Folder } from "lucide-react";
import BoardList from "./BoardList";
import KanbanBoard from "./KanbanBoard";
import CreateBoard from "./CreateBoard";
import InviteUser from "./InviteUser";
import BoardJoin from "./BoardJoin";

export default function Dashboard() {
  const { currentUser, logout } = useAuth();
  const [selectedBoard, setSelectedBoard] = useState(null);
  const [showCreateBoard, setShowCreateBoard] = useState(false);
  const [showInviteUser, setShowInviteUser] = useState(false);
  const [activeTab, setActiveTab] = useState('boards'); // 'boards', 'invitations'

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Failed to log out:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">
                Kanban Board
              </h1>
            </div>

            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                Welcome, {currentUser?.email}
              </span>

              {selectedBoard && (
                <>
                  <button
                    onClick={() => setShowInviteUser(true)}
                    className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    <Users className="h-4 w-4 mr-2" />
                    Share Board
                  </button>
                </>
              )}

              <button
                onClick={handleLogout}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!selectedBoard ? (
          <div>
            {/* Tab Navigation */}
            <div className="border-b border-gray-200 mb-8">
              <nav className="-mb-px flex space-x-8">
                <button
                  onClick={() => setActiveTab('boards')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'boards'
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <Folder className="h-4 w-4" />
                    <span>My Boards</span>
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab('invitations')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'invitations'
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <Mail className="h-4 w-4" />
                    <span>Board Invitations</span>
                  </div>
                </button>
              </nav>
            </div>

            {/* Tab Content */}
            {activeTab === 'boards' ? (
              <div>
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-2xl font-bold text-gray-900">Your Boards</h2>
                  <button
                    onClick={() => setShowCreateBoard(true)}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create New Board
                  </button>
                </div>
                
                <BoardList onSelectBoard={setSelectedBoard} />
              </div>
            ) : (
              <div>
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900">Board Invitations</h2>
                  <p className="text-gray-600 mt-2">
                    Accept or decline invitations to collaborate on boards.
                  </p>
                </div>
                
                <BoardJoin />
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setSelectedBoard(null)}
                  className="text-indigo-600 hover:text-indigo-500 font-medium"
                >
                  ← Back to Boards
                </button>
                <h2 className="text-2xl font-bold text-gray-900">
                  {selectedBoard.name}
                </h2>
              </div>

              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setShowInviteUser(true)}
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  <Users className="h-4 w-4 mr-2" />
                  Share Board
                </button>
              </div>
            </div>

            <KanbanBoard board={selectedBoard} />
          </div>
        )}
      </main>

      {/* Modals */}
      {showCreateBoard && (
        <CreateBoard
          onClose={() => setShowCreateBoard(false)}
          onBoardCreated={(board) => {
            setSelectedBoard(board);
            setShowCreateBoard(false);
          }}
        />
      )}

      {showInviteUser && selectedBoard && (
        <InviteUser
          board={selectedBoard}
          onClose={() => setShowInviteUser(false)}
          onBoardUpdated={() => {
            // Refresh board data if needed
          }}
        />
      )}
    </div>
  );
}
