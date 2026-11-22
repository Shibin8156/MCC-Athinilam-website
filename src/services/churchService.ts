import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { DEFAULT_CHURCH_CONFIG } from '../data/defaultChurch';
import {
  ChurchConfig,
  PrayerRequestData,
  PrayerSubmissionRecord,
  SubscriberRecord,
  VisitFormData,
  VisitSubmissionRecord,
} from '../types/church';
import {
  clampChurchSettingsPayload,
  clampString,
  mergeChurchConfig,
} from '../utils/churchLogic';

export interface FormDeliveryResult {
  savedToDatabase: boolean;
  emailed: boolean;
  emailMessage?: string;
}

function generateDocId(prefix: string): string {
  const rand =
    typeof globalThis.crypto?.randomUUID === 'function'
      ? globalThis.crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return `${prefix}_${Date.now()}_${rand}`;
}

function formatTimestamp(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }
  return 'Just now';
}

async function sendViaFormSubmit(
  targetEmail: string,
  payload: Record<string, string>
): Promise<{ ok: boolean; message?: string }> {
  const cleanEmail = clampString(targetEmail, 160);
  if (!cleanEmail) return { ok: false, message: 'No church email configured.' };

  try {
    const res = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(cleanEmail)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          ...payload,
          _template: 'table',
          _captcha: 'false',
        }),
      }
    );

    const data = (await res.json().catch(() => ({}))) as {
      success?: string | boolean;
      message?: string;
    };
    const succeeded =
      res.ok && (data.success === true || data.success === 'true');
    return { ok: succeeded, message: data.message };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'Email request failed.',
    };
  }
}

export async function submitVisitPlan(
  churchEmail: string,
  form: VisitFormData,
  serviceTitle: string
): Promise<FormDeliveryResult> {
  const id = generateDocId('visit');
  const path = `visitRequests/${id}`;

  try {
    await setDoc(doc(db, 'visitRequests', id), {
      name: clampString(form.name, 120),
      email: clampString(form.email, 160),
      phone: clampString(form.phone, 40),
      serviceId: clampString(form.serviceId, 80),
      serviceTitle: clampString(serviceTitle, 140),
      visitDate: clampString(form.visitDate, 32),
      guests: clampString(form.guests || '1', 16),
      childcareNeeded: Boolean(form.childcareNeeded),
      notes: clampString(form.notes, 1200),
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  const emailRes = await sendViaFormSubmit(churchEmail, {
    _subject: `Plan a Visit: ${clampString(form.name, 80)} (${clampString(form.visitDate, 32)})`,
    _replyto: clampString(form.email, 160),
    Submission_Type: 'Plan a Visit',
    Visitor_Name: clampString(form.name, 120),
    Visitor_Email: clampString(form.email, 160),
    Phone: clampString(form.phone || 'Not provided', 40),
    Service: clampString(serviceTitle || form.serviceId, 140),
    Date: clampString(form.visitDate, 32),
    Sunday_School_Info: form.childcareNeeded ? 'Yes' : 'No',
    Notes: clampString(form.notes || 'None', 1200),
  });

  return {
    savedToDatabase: true,
    emailed: emailRes.ok,
    emailMessage: emailRes.message,
  };
}

export async function submitPrayerRequest(
  churchEmail: string,
  form: PrayerRequestData
): Promise<FormDeliveryResult> {
  const id = generateDocId('prayer');
  const path = `prayerRequests/${id}`;

  try {
    await setDoc(doc(db, 'prayerRequests', id), {
      name: clampString(form.name, 120),
      email: clampString(form.email, 160),
      isConfidential: Boolean(form.isConfidential),
      requestText: clampString(form.requestText, 2000),
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  const emailRes = await sendViaFormSubmit(churchEmail, {
    _subject: `Prayer Request from ${clampString(form.name, 80)} — MCC Athinilam`,
    ...(form.email.trim() ? { _replyto: clampString(form.email, 160) } : {}),
    Submission_Type: 'Prayer Request',
    Name: clampString(form.name, 120),
    Email: clampString(form.email || 'Not provided', 160),
    Confidentiality: form.isConfidential ? 'Pastors Only' : 'Church Prayer Fellowship',
    Prayer_Intention: clampString(form.requestText, 2000),
  });

  return {
    savedToDatabase: true,
    emailed: emailRes.ok,
    emailMessage: emailRes.message,
  };
}

export async function submitNewsletterSubscription(
  churchEmail: string,
  subscriberEmail: string
): Promise<FormDeliveryResult> {
  const id = generateDocId('sub');
  const path = `newsletterSubscribers/${id}`;
  const cleanSubscriber = clampString(subscriberEmail, 160);

  try {
    await setDoc(doc(db, 'newsletterSubscribers', id), {
      email: cleanSubscriber,
      status: 'active',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  const emailRes = await sendViaFormSubmit(churchEmail, {
    _subject: `New Stay Connected Subscriber — MCC Athinilam`,
    _replyto: cleanSubscriber,
    Submission_Type: 'Stay Connected Subscription',
    Subscriber_Email: cleanSubscriber,
  });

  return {
    savedToDatabase: true,
    emailed: emailRes.ok,
    emailMessage: emailRes.message,
  };
}

export function subscribePublicChurchSettings(
  onUpdate: (config: ChurchConfig) => void
): () => void {
  const settingsRef = doc(db, 'churchSettings', 'public');
  return onSnapshot(
    settingsRef,
    (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        onUpdate(
          mergeChurchConfig({
            ...data,
            families: DEFAULT_CHURCH_CONFIG.families,
          })
        );
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, 'churchSettings/public');
    }
  );
}

export async function savePublicChurchSettings(
  config: ChurchConfig,
  updatedByEmail: string
): Promise<void> {
  const path = 'churchSettings/public';
  const payload = clampChurchSettingsPayload(config, updatedByEmail);
  try {
    await setDoc(doc(db, 'churchSettings', 'public'), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchChurchInbox(): Promise<{
  visits: VisitSubmissionRecord[];
  prayers: PrayerSubmissionRecord[];
  subscribers: SubscriberRecord[];
}> {
  try {
    const [visitsSnap, prayersSnap, subsSnap] = await Promise.all([
      getDocs(
        query(collection(db, 'visitRequests'), orderBy('createdAt', 'desc'))
      ),
      getDocs(
        query(collection(db, 'prayerRequests'), orderBy('createdAt', 'desc'))
      ),
      getDocs(
        query(
          collection(db, 'newsletterSubscribers'),
          orderBy('createdAt', 'desc')
        )
      ),
    ]);

    const visits: VisitSubmissionRecord[] = visitsSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        email: String(data.email || ''),
        phone: String(data.phone || ''),
        serviceId: String(data.serviceId || ''),
        serviceTitle: String(data.serviceTitle || ''),
        visitDate: String(data.visitDate || ''),
        guests: String(data.guests || '1'),
        childcareNeeded: Boolean(data.childcareNeeded),
        notes: String(data.notes || ''),
        status: data.status === 'reviewed' ? 'reviewed' : 'new',
        createdAtText: formatTimestamp(data.createdAt),
      };
    });

    const prayers: PrayerSubmissionRecord[] = prayersSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        email: String(data.email || ''),
        isConfidential: Boolean(data.isConfidential),
        requestText: String(data.requestText || ''),
        status: data.status === 'reviewed' ? 'reviewed' : 'new',
        createdAtText: formatTimestamp(data.createdAt),
      };
    });

    const subscribers: SubscriberRecord[] = subsSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        email: String(data.email || ''),
        status: data.status === 'archived' ? 'archived' : 'active',
        createdAtText: formatTimestamp(data.createdAt),
      };
    });

    return { visits, prayers, subscribers };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'churchInbox');
  }
}

export async function markInboxItemReviewed(
  collectionName: 'visitRequests' | 'prayerRequests',
  id: string
): Promise<void> {
  const path = `${collectionName}/${id}`;
  try {
    await updateDoc(doc(db, collectionName, id), { status: 'reviewed' });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInboxItem(
  collectionName: 'visitRequests' | 'prayerRequests' | 'newsletterSubscribers',
  id: string
): Promise<void> {
  const path = `${collectionName}/${id}`;
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
