import { useState, useEffect } from 'react';
import { doc, updateDoc, arrayUnion, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { X, Mail, Users, AlertCircle, CheckCircle, UserX, Trash2, Send } from 'lucide-react';
import emailjs from '@emailjs/browser';
import { emailjsConfig } from '../config/emailjs';

export default function InviteUser({ board, onClose, onBoardUpdated }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pendingInvites, setPendingInvites] = useState([]);
  const [currentParticipants, setCurrentParticipants] = useState([]);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (board) {
      loadBoardData();
    }
  }, [board]);

  const loadBoardData = async () => {
    try {
      const boardRef = doc(db, 'boards', board.id);
      const boardDoc = await getDoc(boardRef);
      
      if (boardDoc.exists()) {
        const boardData = boardDoc.data();
        setPendingInvites(boardData.pendingInvites || []);
        setCurrentParticipants(boardData.participants || []);
      }
    } catch (error) {
      console.error('Error loading board data:', error);
    }
  };

  const sendInvitationEmail = async (inviteeEmail, boardName, boardDescription) => {
    try {
      // Check if EmailJS is properly configured
      if (emailjsConfig.serviceId === 'YOUR_SERVICE_ID' || 
          emailjsConfig.templateId === 'YOUR_TEMPLATE_ID' || 
          emailjsConfig.publicKey === 'YOUR_PUBLIC_KEY') {
        console.warn('EmailJS not configured. Please set up your credentials.');
        return false;
      }

      // EmailJS configuration
      const templateParams = {
        to_email: inviteeEmail,
        board_name: boardName,
        board_description: boardDescription || 'No description provided',
        inviter_email: currentUser.email,
        board_id: board.id,
        app_url: window.location.origin
      };

      // Send email using EmailJS
      const response = await emailjs.send(
        emailjsConfig.serviceId,
        emailjsConfig.templateId,
        templateParams,
        emailjsConfig.publicKey
      );

      console.log('Email sent successfully:', response);
      return true;
    } catch (error) {
      console.error('Error sending email:', error);
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email.trim()) return;

    // Check if user is already a participant
    if (currentParticipants.includes(email.trim().toLowerCase())) {
      setError('This user is already a participant on this board.');
      return;
    }

    // Check if invitation is already pending
    if (pendingInvites.some(invite => invite.email === email.trim().toLowerCase())) {
      setError('An invitation has already been sent to this email.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      // First, send the invitation email
      const emailSent = await sendInvitationEmail(
        email.trim(),
        board.name,
        board.description
      );

      if (!emailSent) {
        setError('Failed to send invitation email. Please check EmailJS configuration.');
        setLoading(false);
        return;
      }

      // If email sent successfully, save to database
      const boardRef = doc(db, 'boards', board.id);
      await updateDoc(boardRef, {
        pendingInvites: arrayUnion({
          email: email.trim().toLowerCase(),
          invitedBy: currentUser.uid,
          invitedAt: new Date(),
          status: 'pending'
        })
      });
      
      setSuccess(`Invitation sent successfully to ${email.trim()}`);
      setEmail('');
      
      // Reload board data
      await loadBoardData();
      
      // Clear success message after 5 seconds
      setTimeout(() => setSuccess(''), 5000);
    } catch (error) {
      console.error('Error inviting user:', error);
      setError('Failed to send invitation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const removeInvitation = async (inviteEmail) => {
    try {
      const boardRef = doc(db, 'boards', board.id);
      const updatedInvites = pendingInvites.filter(invite => invite.email !== inviteEmail);
      
      await updateDoc(boardRef, {
        pendingInvites: updatedInvites
      });
      
      setPendingInvites(updatedInvites);
      setSuccess('Invitation removed successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error removing invitation:', error);
      setError('Failed to remove invitation.');
    }
  };

  const removeParticipant = async (participantEmail) => {
    if (participantEmail === currentUser.email) {
      setError('You cannot remove yourself from the board.');
      return;
    }

    try {
      const boardRef = doc(db, 'boards', board.id);
      const updatedParticipants = currentParticipants.filter(p => p !== participantEmail);
      
      await updateDoc(boardRef, {
        participants: updatedParticipants
      });
      
      setCurrentParticipants(updatedParticipants);
      setSuccess('Participant removed successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error removing participant:', error);
      setError('Failed to remove participant.');
    }
  };

  const resendInvitation = async (invite) => {
    try {
      setLoading(true);
      setError('');
      
      const emailSent = await sendInvitationEmail(
        invite.email,
        board.name,
        board.description
      );

      if (emailSent) {
        setSuccess(`Invitation resent successfully to ${invite.email}`);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError('Failed to resend invitation email.');
      }
    } catch (error) {
      console.error('Error resending invitation:', error);
      setError('Failed to resend invitation.');
    } finally {
      setLoading(false);
    }
  };

  const isOwner = board.owner === currentUser?.uid;

  if (!isOwner) {
    return (
      <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
        <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
          <div className="text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-yellow-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Access Denied</h3>
            <p className="text-sm text-gray-500 mb-4">
              Only board owners can manage board sharing.
            </p>
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Board Sharing - {board.name}</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
            <div className="flex items-center">
              <Users className="h-4 w-4 text-blue-600 mr-2" />
              <p className="text-sm text-blue-800">
                Invite users to collaborate on "{board.name}". They will receive an email invitation and be able to view and edit the board.
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
              {success}
            </div>
          )}

          {/* Invite New User Form */}
          <form onSubmit={handleSubmit} className="mb-6 p-4 border border-gray-200 rounded-md">
            <h4 className="text-md font-medium text-gray-900 mb-3">Invite New User</h4>
            <div className="flex space-x-3">
              <div className="flex-1">
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter email address"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading || !email.trim()}
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Send Invitation
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Current Participants */}
          <div className="mb-6">
            <h4 className="text-md font-medium text-gray-900 mb-3 flex items-center">
              <Users className="h-4 w-4 mr-2" />
              Current Participants ({currentParticipants.length})
            </h4>
            <div className="space-y-2">
              {currentParticipants.map((participant, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                  <div className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                    <span className="text-sm text-gray-700">{participant}</span>
                    {participant === board.owner && (
                      <span className="ml-2 px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">Owner</span>
                    )}
                  </div>
                  {participant !== currentUser.email && (
                    <button
                      onClick={() => removeParticipant(participant)}
                      className="text-red-600 hover:text-red-800 p-1"
                      title="Remove participant"
                    >
                      <UserX className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Pending Invitations */}
          {pendingInvites.length > 0 && (
            <div className="mb-6">
              <h4 className="text-md font-medium text-gray-900 mb-3 flex items-center">
                <Mail className="h-4 w-4 mr-2" />
                Pending Invitations ({pendingInvites.length})
              </h4>
              <div className="space-y-2">
                {pendingInvites.map((invite, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-yellow-50 rounded-md">
                    <div className="flex items-center">
                      <Mail className="h-4 w-4 text-yellow-600 mr-2" />
                      <span className="text-sm text-gray-700">{invite.email}</span>
                      <span className="ml-2 text-xs text-gray-500">
                        Invited {invite.invitedAt?.toDate?.() ? new Date(invite.invitedAt.toDate()).toLocaleDateString() : 'Recently'}
                      </span>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => resendInvitation(invite)}
                        disabled={loading}
                        className="text-blue-600 hover:text-blue-800 p-1"
                        title="Resend invitation"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => removeInvitation(invite.email)}
                        className="text-red-600 hover:text-red-800 p-1"
                        title="Remove invitation"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
            <p className="text-sm text-yellow-800">
              <strong>Note:</strong> Invitations are sent via email. Users will receive an email with a link to join the board.
              Make sure to configure EmailJS with your service credentials for email functionality.
            </p>
          </div>

          <div className="flex justify-end pt-4">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
