import { eq, and, gt } from "drizzle-orm";
import { getDb } from "../db";
import { otpRequests } from "../../drizzle/schema";

// Generate a random 6-digit OTP code
export function generateOTPCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Send OTP via SMS (mock implementation - replace with real SMS service)
export async function sendOTPViaSMS(phoneNumber: string, code: string): Promise<boolean> {
  try {
    // Mock implementation - in production, use Twilio, AWS SNS, etc.
    console.log(`[OTP] Sending code ${code} to ${phoneNumber}`);
    
    // Simulate SMS sending
    // In production:
    // const client = twilio(accountSid, authToken);
    // await client.messages.create({
    //   body: `Your SEIF AI verification code is: ${code}`,
    //   from: '+1234567890',
    //   to: phoneNumber,
    // });
    
    return true;
  } catch (error) {
    console.error('[OTP] Failed to send SMS:', error);
    return false;
  }
}

// Request OTP
export async function requestOTP(phoneNumber: string): Promise<{ success: boolean; message: string }> {
  try {
    const db = await getDb();
    if (!db) {
      return {
        success: false,
        message: 'خطأ في الاتصال بقاعدة البيانات',
      };
    }

    // Check if there's a recent OTP request
    const recentOTP = await db
      .select()
      .from(otpRequests)
      .where(
        and(
          eq(otpRequests.phoneNumber, phoneNumber),
          gt(otpRequests.expiresAt, new Date())
        )
      )
      .limit(1);

    if (recentOTP.length > 0) {
      return {
        success: false,
        message: 'تم إرسال كود التحقق مؤخراً. يرجى الانتظار قبل طلب كود جديد',
      };
    }

    // Generate new OTP
    const code = generateOTPCode();
    const expiresAt = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes

    // Save to database
    await db.insert(otpRequests).values({
      phoneNumber,
      code,
      expiresAt,
      attempts: 0,
      verified: 0,
    });

    // Send SMS
    const sent = await sendOTPViaSMS(phoneNumber, code);

    if (!sent) {
      return {
        success: false,
        message: 'فشل إرسال الكود. يرجى المحاولة لاحقاً',
      };
    }

    return {
      success: true,
      message: 'تم إرسال الكود إلى رقمك',
    };
  } catch (error) {
    console.error('[OTP] Request error:', error);
    return {
      success: false,
      message: 'حدث خطأ. يرجى المحاولة لاحقاً',
    };
  }
}

// Verify OTP
export async function verifyOTP(
  phoneNumber: string,
  code: string
): Promise<{ success: boolean; message: string; otpId?: number }> {
  try {
    const db = await getDb();
    if (!db) {
      return {
        success: false,
        message: 'خطأ في الاتصال بقاعدة البيانات',
      };
    }

    // Find the OTP request
    const otpRecord = await db
      .select()
      .from(otpRequests)
      .where(
        and(
          eq(otpRequests.phoneNumber, phoneNumber),
          eq(otpRequests.code, code),
          gt(otpRequests.expiresAt, new Date()),
          eq(otpRequests.verified, 0)
        )
      )
      .limit(1);

    if (otpRecord.length === 0) {
      // Increment attempts
      const failedOTP = await db
        .select()
        .from(otpRequests)
        .where(
          and(
            eq(otpRequests.phoneNumber, phoneNumber),
            gt(otpRequests.expiresAt, new Date())
          )
        )
        .limit(1);

      if (failedOTP.length > 0) {
        const attempts = (failedOTP[0].attempts || 0) + 1;
        if (attempts >= 5) {
          return {
            success: false,
            message: 'تجاوزت عدد محاولات الإدخال. يرجى طلب كود جديد',
          };
        }

        await db
          .update(otpRequests)
          .set({ attempts })
          .where(eq(otpRequests.id, failedOTP[0].id));
      }

      return {
        success: false,
        message: 'الكود غير صحيح. يرجى المحاولة مرة أخرى',
      };
    }

    // Mark as verified
    const otp = otpRecord[0];
    await db
      .update(otpRequests)
      .set({ verified: 1 })
      .where(eq(otpRequests.id, otp.id));

    return {
      success: true,
      message: 'تم التحقق بنجاح',
      otpId: otp.id,
    };
  } catch (error) {
    console.error('[OTP] Verification error:', error);
    return {
      success: false,
      message: 'حدث خطأ أثناء التحقق',
    };
  }
}
