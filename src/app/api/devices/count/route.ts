import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Device } from '@/models/Device';

export async function GET() {
  try {
    await connectDB();
    const count = await Device.countDocuments();
    return NextResponse.json({ count });
  } catch (error) {
    console.error('Error getting device count:', error);
    return NextResponse.json({ count: 0, error: 'Failed to get device count' }, { status: 500 });
  }
}
