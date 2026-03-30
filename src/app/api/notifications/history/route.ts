import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Notification } from '@/models/Notification';

export async function GET() {
  try {
    await connectDB();
    const notifications = await Notification.find({}).sort({ sentAt: -1 }).limit(50);
    return NextResponse.json({ notifications });
  } catch (error) {
    console.error('Error getting notifications:', error);
    return NextResponse.json({ notifications: [], error: 'Failed to get notifications' }, { status: 500 });
  }
}
