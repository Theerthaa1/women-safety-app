import React, { useEffect, useState } from 'react';
import { AlertCircle, Plus, Trash2, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

interface Contact {
  id: string;
  name: string;
  phone: string;
}

export default function Dashboard() {
  const { signOut, session } = useAuth();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [newContact, setNewContact] = useState({ name: '', phone: '' });
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    const { data, error } = await supabase
      .from('emergency_contacts')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching contacts:', error);
      toast.error('Failed to fetch contacts');
    } else {
      setContacts(data || []);
    }
  };

  const addContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (contacts.length >= 3) {
      toast.error('Maximum 3 emergency contacts allowed');
      return;
    }

    if (!session?.user?.id) {
      toast.error('You must be logged in to add contacts');
      return;
    }

    const { error } = await supabase.from('emergency_contacts').insert([
      {
        name: newContact.name,
        phone: newContact.phone,
        user_id: session.user.id
      },
    ]);

    if (error) {
      console.error('Error adding contact:', error);
      toast.error('Failed to add contact');
    } else {
      toast.success('Contact added successfully');
      setNewContact({ name: '', phone: '' });
      setIsAdding(false);
      fetchContacts();
    }
  };

  const deleteContact = async (id: string) => {
    const { error } = await supabase
      .from('emergency_contacts')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting contact:', error);
      toast.error('Failed to delete contact');
    } else {
      toast.success('Contact deleted successfully');
      fetchContacts();
    }
  };

  const handlePanic = () => {
    // Simulate sending alerts
    contacts.forEach(contact => {
      toast.success(`Alert sent to ${contact.name} (${contact.phone})`);
    });
    
    // In production, this would trigger the Twilio SMS service
    toast('Emergency services have been notified', {
      icon: '🚨',
    });
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success('Signed out successfully');
    } catch (error) {
      toast.error('Failed to sign out');
    }
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Emergency Contacts</h1>
          <button
            onClick={handleSignOut}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <LogOut className="w-5 h-5 mr-2" />
            Sign Out
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Your Emergency Contacts
            </h2>
            {contacts.length < 3 && (
              <button
                onClick={() => setIsAdding(true)}
                className="flex items-center text-purple-600 hover:text-purple-700"
              >
                <Plus className="w-5 h-5 mr-1" />
                Add Contact
              </button>
            )}
          </div>

          {isAdding && (
            <form onSubmit={addContact} className="mb-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Name
                </label>
                <input
                  type="text"
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500"
                  value={newContact.name}
                  onChange={(e) =>
                    setNewContact({ ...newContact, name: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500"
                  value={newContact.phone}
                  onChange={(e) =>
                    setNewContact({ ...newContact, phone: e.target.value })
                  }
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-md"
                >
                  Save Contact
                </button>
              </div>
            </form>
          )}

          {contacts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <AlertCircle className="w-12 h-12 mx-auto mb-3 text-gray-400" />
              <p>No emergency contacts added yet.</p>
              <p className="text-sm">Add up to 3 emergency contacts.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {contacts.map((contact) => (
                <div
                  key={contact.id}
                  className="flex justify-between items-center p-4 bg-gray-50 rounded-lg"
                >
                  <div>
                    <h3 className="font-medium text-gray-900">{contact.name}</h3>
                    <p className="text-gray-600">{contact.phone}</p>
                  </div>
                  <button
                    onClick={() => deleteContact(contact.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={handlePanic}
          className="w-full py-4 bg-red-600 hover:bg-red-700 text-white text-lg font-bold rounded-lg shadow-lg transition-colors duration-200"
        >
          🚨 PANIC BUTTON
        </button>
      </div>
    </div>
  );
}