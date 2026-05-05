import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  Timestamp, 
  QueryConstraint
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, isFirebaseConfigured } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';

export function useFirestore<T>(collectionName: string, options: { 
  mineOnly?: boolean, 
  orderByField?: string,
  orderDir?: 'asc' | 'desc'
} = { mineOnly: true, orderByField: 'date', orderDir: 'desc' }) {
  const { user } = useAuth();
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setData([]);
      setLoading(false);
      return;
    }
    // If mineOnly is true and there's no user, we can't fetch.
    // If mineOnly is false, we can fetch even without a user (public read).
    if (options.mineOnly && !user) {
      setData([]);
      setLoading(false);
      return;
    }

    const constraints: QueryConstraint[] = [];
    if (options.mineOnly && user) {
      constraints.push(where('userId', '==', user.uid));
    }
    
    if (options.orderByField) {
      constraints.push(orderBy(options.orderByField, options.orderDir || 'desc'));
    }

    const q = query(
      collection(db, collectionName),
      ...constraints
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as T[];
      setData(items);
      setLoading(false);
    }, (error) => {
      // For public collections, we might not want to throw a full handleFirestoreError if it's just "permission-denied" while not logged in
      if (error.code === 'permission-denied' && !user) {
        console.warn("Public read restricted for", collectionName);
      } else {
        handleFirestoreError(error, OperationType.LIST, collectionName);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, collectionName, JSON.stringify(options)]);

  const add = async (item: any) => {
    if (!user && options.mineOnly) return;
    try {
      const payload = { ...item };
      if (options.mineOnly && user) {
        payload.userId = user.uid;
      }
      if (!payload.date && !payload.createdAt) {
        payload.date = new Date().toISOString();
      }
      return await addDoc(collection(db, collectionName), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, collectionName);
    }
  };

  const update = async (id: string, item: any) => {
    try {
      await updateDoc(doc(db, collectionName, id), item);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, collectionName);
    }
  };

  const remove = async (id: string) => {
    try {
      await deleteDoc(doc(db, collectionName, id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, collectionName);
    }
  };

  return { data, loading, add, update, remove };
}
