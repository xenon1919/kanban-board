import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { Folder, Users, Calendar, Mail, Share2 } from 'lucide-react';

export default function BoardList({ onSelectBoard }) {
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (!currentUser) return;

    // Query boards where the current user is either the owner or an invited user
    const q = query(
      collection(db, 'boards'),
      where('participants', 'array-contains', currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const boardsData = [];
      querySnapshot.forEach((doc) => {
        boardsData.push({
          id: doc.id,
          ...doc.data()
        });
      });
      setBoards(boardsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const getBoardStatus = (board) => {
    if (board.owner === currentUser?.uid) {
      return { type: 'owner', label: 'Owner', color: 'bg-blue-100 text-blue-800' };
    } else {
      return { type: 'participant', label: 'Collaborator', color: 'bg-green-100 text-green-800' };
    }
  };

  const getPendingInvitesCount = (board) => {
    return board.pendingInvites?.length || 0;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (boards.length === 0) {
    return (
      <div className="text-center py-12">
        <Folder className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No boards</h3>
        <p className="mt-1 text-sm text-gray-500">
          Get started by creating a new board.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {boards.map((board) => {
        const status = getBoardStatus(board);
        const pendingInvites = getPendingInvitesCount(board);
        
        return (
          <div
            key={board.id}
            onClick={() => onSelectBoard(board)}
            className="bg-white overflow-hidden shadow rounded-lg cursor-pointer hover:shadow-md transition-shadow duration-200"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Folder className="h-8 w-8 text-indigo-600" />
                  </div>
                  <div className="ml-3">
                    <h3 className="text-lg font-medium text-gray-900">
                      {board.name}
                    </h3>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
                      {status.label}
                    </span>
                  </div>
                </div>
                
                {board.owner === currentUser?.uid && pendingInvites > 0 && (
                  <div className="flex items-center space-x-1 text-yellow-600">
                    <Mail className="h-4 w-4" />
                    <span className="text-xs font-medium">{pendingInvites}</span>
                  </div>
                )}
              </div>
              
              <p className="text-sm text-gray-500 mb-4">
                {board.description || 'No description'}
              </p>
              
              <div className="flex items-center justify-between text-sm text-gray-500">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center">
                    <Users className="h-4 w-4 mr-1" />
                    <span>{board.participants?.length || 1} member{board.participants?.length !== 1 ? 's' : ''}</span>
                  </div>
                  
                  {board.owner === currentUser?.uid && (
                    <div className="flex items-center">
                      <Share2 className="h-4 w-4 mr-1" />
                      <span>Shared</span>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  <span>{board.createdAt?.toDate ? new Date(board.createdAt.toDate()).toLocaleDateString() : 'Recently'}</span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
