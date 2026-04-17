import { collection, addDoc, getDocs, doc, deleteDoc, query, orderBy, where, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import type { User } from 'firebase/auth';

export interface Event {
  id?: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  category: 'musica' | 'cultural' | 'deportivo' | 'gastronomia' | 'feria' | 'otro';
  imageUrl?: string;
  price?: string;
  organizer?: string;
  createdAt?: any;
  createdBy?: string;
  createdByEmail?: string;
}

export interface Comment {
  id?: string;
  eventId: string;
  userId: string;
  userEmail: string;
  text: string;
  createdAt?: any;
}

export async function getEvents() {
  const eventsRef = collection(db, 'events');
  const q = query(eventsRef, orderBy('date', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Event[];
}

export async function getUpcomingEvents() {
  const today = new Date().toISOString().split('T')[0];
  const eventsRef = collection(db, 'events');
  const q = query(eventsRef, where('date', '>=', today), orderBy('date', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Event[];
}

export async function getEventById(id: string) {
  const eventsRef = collection(db, 'events');
  const snapshot = await getDocs(eventsRef);
  const found = snapshot.docs.find(doc => doc.id === id);
  return found ? { id: found.id, ...found.data() } as Event : null;
}

export async function createEvent(user: User, eventData: Omit<Event, 'id' | 'createdAt' | 'createdBy' | 'createdByEmail'>) {
  const eventsRef = collection(db, 'events');
  return addDoc(eventsRef, {
    ...eventData,
    createdBy: user.uid,
    createdByEmail: user.email,
    createdAt: serverTimestamp()
  });
}

export async function deleteEvent(eventId: string, userId: string) {
  const eventRef = doc(db, 'events', eventId);
  await deleteDoc(eventRef);
}

export async function getComments(eventId: string) {
  const commentsRef = collection(db, 'comments');
  const q = query(commentsRef, where('eventId', '==', eventId), orderBy('createdAt', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Comment[];
}

export async function addComment(user: User, eventId: string, text: string) {
  const commentsRef = collection(db, 'comments');
  return addDoc(commentsRef, {
    eventId,
    userId: user.uid,
    userEmail: user.email,
    text,
    createdAt: serverTimestamp()
  });
}

export async function deleteComment(commentId: string) {
  const commentRef = doc(db, 'comments', commentId);
  await deleteDoc(commentRef);
}
