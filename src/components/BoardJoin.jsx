import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Users, CheckCircle, X, AlertCircle } from 'lucide-react';

export default function BoardJoin() {
  const [pendingInvites, setPendingInvites] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (currentUser) {
      loadPendingInvites();
    }
  }, [currentUser]);

  const loadPendingInvites = async () => {
    try {
      // Query boards where the current user's email is in pendingInvites
      const boardsRef = collection(db, 'boards');
      const q = query(
        boardsRef,
        where('pendingInvites', 'array-contains', currentUser.email.toLowerCase())
      );
      
      const querySnapshot = await getDocs(q);
      const invites = [];
      
      querySnapshot.forEach((doc) => {
        const boardData = doc.data();
        const invite = boardData.pendingInvites.find(
          invite => invite.email === currentUser.email.toLowerCase()
        );
        
        if (invite) {
          invites.push({
            boardId: doc.id,
            boardName: boardData.name,
            boardDescription: boardData.description,
            invitedBy: invite.invitedBy,
            invitedAt: invite.invitedAt,
            ...invite
          });
        }
      });
      
      setPendingInvites(invites);
    } catch (error) {
      console.error('Error loading pending invites:', error);
    } finally {
      setLoading(false);
    }
  };

  const acceptInvitation = async (invite) => {
    try {
      const boardRef = doc(db, 'boards', invite.boardId);
      
      // Add user to participants
      await updateDoc(boardRef, {
        participants: arrayUnion(currentUser.uid)
      });
      
      // Remove from pendingInvites
      const boardDoc = await getDocs(query(collection(db, 'boards'), where('__name__', '==', invite.boardId)));
      if (!boardDoc.empty) {
        const boardData = boardDoc.docs[0].data();
        const updatedInvites = boardData.pendingInvites.filter(
          pendingInvite => pendingInvite.email !== currentUser.email.toLowerCase()
        );
        
        await updateDoc(boardRef, {
          pendingInvites: updatedInvites
        });
      }
      
      // Remove from local state
      setPendingInvites(prev => prev.filter(inv => inv.boardId !== invite.boardId));
      
    } catch (error) {
      console.error('Error accepting invitation:', error);
    }
  };

  const declineInvitation = async (invite) => {
    try {
      const boardRef = doc(db, 'boards', invite.boardId);
      
      // Remove from pendingInvites
      const boardDoc = await getDocs(query(collection(db, 'boards'), where('__name__', '==', invite.boardId)));
      if (!boardDoc.empty) {
        const boardData = boardDoc.docs[0].data();
        const updatedInvites = boardData.pendingInvites.filter(
          pendingInvite => pendingInvite.email !== currentUser.email.toLowerCase()
        );
        
        await updateDoc(boardRef, {
          pendingInvites: updatedInvites
        });
      }
      
      // Remove from local state
      setPendingInvites(prev => prev.filter(inv => inv.boardId !== invite.boardId));
      
    } catch (error) {
      console.error('Error declining invitation:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (pendingInvites.length === 0) {
    return (
      <div className="text-center py-8">
        <Mail className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Pending Invitations</h3>
        <p className="text-sm text-gray-500">
          You don't have any pending board invitations at the moment.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2 mb-6">
        <Mail className="h-5 w-5 text-indigo-600" />
        <h2 className="text-xl font-semibold text-gray-900">Board Invitations</h2>
        <span className="bg-indigo-100 text-indigo-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
          {pendingInvites.length}
        </span>
      </div>

      <div className="grid gap-4">
        {pendingInvites.map((invite, index) => (
          <div key={index} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <h3 className="text-lg font-medium text-gray-900">{invite.boardName}</h3>
                  <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2 py-1 rounded-full">
                    Pending
                  </span>
                </div>
                
                {invite.boardDescription && (
                  <p className="text-sm text-gray-600 mb-3">{invite.boardDescription}</p>
                )}
                
                <div className="flex items-center space-x-4 text-xs text-gray-500">
                  <div className="flex items-center space-x-1">
                    <Users className="h-3 w-3" />
                    <span>Invited by: {invite.invitedBy}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Mail className="h-3 w-3" />
                    <span>
                      {invite.invitedAt?.toDate?.() 
                        ? new Date(invite.invitedAt.toDate()).toLocaleDateString()
                        : 'Recently'
                      }
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex space-x-2 ml-4">
                <button
                  onClick={() => acceptInvitation(invite)}
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Accept
                </button>
                <button
                  onClick={() => declineInvitation(invite)}
                  className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  <X className="h-4 w-4 mr-1" />
                  Decline
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
        <div className="flex items-start">
          <AlertCircle className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
          <div>
            <p className="text-sm text-blue-800">
              <strong>Accepting an invitation</strong> will give you access to view and edit the board. 
              You can leave the board at any time from the board settings.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
