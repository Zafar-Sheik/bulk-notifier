import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Device } from '@/models/Device';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');
    
    const devices = await Device.find({}).sort({ createdAt: -1 }).skip(offset).limit(limit);
    const total = await Device.countDocuments();
    
    return NextResponse.json({ devices, total, offset, limit });
  } catch (error) {
    console.error('Error getting devices:', error);
    return NextResponse.json({ devices: [], total: 0, error: 'Failed to get devices' }, { status: 500 });
  }
}
