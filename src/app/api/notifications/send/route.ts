import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Device } from '@/models/Device';
import { Notification } from '@/models/Notification';
import admin from '@/lib/firebase-admin';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();
    const { title, body: notificationBody, data } = body;

    if (!title || !notificationBody) {
      return NextResponse.json(
        { success: false, message: 'Title and body are required' },
        { status: 400 }
      );
    }

    const devices = await Device.find({});
    const tokens = devices.map((d) => d.fcmToken);

    if (tokens.length === 0) {
      return NextResponse.json(
        { success: false, message: 'No devices registered' },
        { status: 400 }
      );
    }

    const message = {
      notification: { title, body: notificationBody },
      data: data || {},
      tokens,
    };

    let successCount = 0;
    let failureCount = 0;

    const batchSize = 500;
    for (let i = 0; i < tokens.length; i += batchSize) {
      const batchTokens = tokens.slice(i, i + batchSize);
      
      try {
        const response = await admin.messaging().sendEachForMulticast({
          ...message,
          tokens: batchTokens,
        });

        successCount += response.successCount;
        failureCount += response.failureCount;
      } catch (batchError) {
        console.error('Error sending batch:', batchError);
        failureCount += batchTokens.length;
      }
    }

    const notification = new Notification({
      title,
      body: notificationBody,
      data,
      sentAt: new Date(),
      successCount,
      failureCount,
    });
    await notification.save();

    return NextResponse.json({
      success: true,
      sent: successCount,
      failed: failureCount,
    });
  } catch (error) {
    console.error('Error sending notification:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to send notification' },
      { status: 500 }
    );
  }
}
