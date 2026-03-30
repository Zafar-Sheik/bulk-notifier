import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Device } from '@/models/Device';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();
    const { token, platform = 'web' } = body;

    if (!token) {
      return NextResponse.json({ success: false, message: 'Token is required' }, { status: 400 });
    }

    const existingDevice = await Device.findOne({ fcmToken: token });
    
    if (existingDevice) {
      return NextResponse.json({ success: true, message: 'Device already registered' });
    }

    const device = new Device({ fcmToken: token, platform });
    await device.save();

    return NextResponse.json({ success: true, message: 'Device registered successfully' });
  } catch (error) {
    console.error('Error registering device:', error);
    return NextResponse.json({ success: false, message: 'Failed to register device' }, { status: 500 });
  }
}
