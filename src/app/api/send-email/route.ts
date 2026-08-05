import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, subject, type, orderDetails } = body;

    if (!email) {
      return NextResponse.json({ error: "Recipient email is required" }, { status: 400 });
    }

    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASSWORD;

    // Build order items HTML
    let itemsHtml = "";
    if (orderDetails?.items && Array.isArray(orderDetails.items)) {
      itemsHtml = orderDetails.items
        .map(
          (item: any) => `
        <tr style="border-bottom: 1px solid #EAEAEA;">
          <td style="padding: 16px 0; font-family: sans-serif; font-size: 14px; color: #111111;">
            <strong>${item.name}</strong><br/>
            <span style="font-size: 12px; color: #666666;">Qty: ${item.quantity}</span>
          </td>
          <td style="padding: 16px 0; text-align: right; font-family: sans-serif; font-size: 14px; color: #111111; font-weight: bold;">
            ₱${Number(item.price * item.quantity).toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </td>
        </tr>
      `
        )
        .join("");
    }

    // Build address string
    const address = orderDetails?.shipping_address
      ? `${orderDetails.shipping_address.firstName} ${orderDetails.shipping_address.lastName}<br/>` +
        `${orderDetails.shipping_address.address}<br/>` +
        `${orderDetails.shipping_address.city}<br/>` +
        `Phone: ${orderDetails.shipping_address.phone}`
      : "No address provided";

    const orderId = orderDetails?.id?.split("-")[0] || orderDetails?.id || "N/A";
    const totalAmount = Number(orderDetails?.total_amount || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
    });

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Order Confirmation - BoDu</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #F9F9F9; -webkit-text-size-adjust: none; text-size-adjust: none;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #F9F9F9; padding: 40px 0;">
          <tr>
            <td align="center">
              <table border="0" cellpadding="0" cellspacing="0" width="600" style="background-color: #FFFFFF; border: 1px solid #EAEAEA; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
                <!-- Header -->
                <tr>
                  <td style="padding: 40px; text-align: center; background-color: #111111; color: #FFFFFF;">
                    <h1 style="margin: 0; font-family: Georgia, serif; font-size: 32px; font-weight: normal; letter-spacing: 4px;">BODU</h1>
                    <p style="margin: 10px 0 0 0; font-family: sans-serif; font-size: 12px; text-transform: uppercase; letter-spacing: 2px; color: #999999;">Curated Living Sanctuary</p>
                  </td>
                </tr>
                
                <!-- Body -->
                <tr>
                  <td style="padding: 40px; background-color: #FFFFFF;">
                    <h2 style="margin: 0 0 10px 0; font-family: Georgia, serif; font-size: 22px; font-weight: normal; color: #111111; text-align: center; italic">Your Sanctuary Order is Confirmed</h2>
                    <p style="margin: 0 0 30px 0; font-family: sans-serif; font-size: 14px; color: #555555; text-align: center; line-height: 1.6;">
                      Thank you for your purchase. We have received your order <strong>#ORD-${orderId}</strong> and are preparing it with meticulous care.
                    </p>
                    
                    <hr style="border: 0; border-top: 1px solid #EAEAEA; margin: 30px 0;"/>
                    
                    <!-- Order Items -->
                    <h3 style="margin: 0 0 10px 0; font-family: sans-serif; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #777777;">Order Details</h3>
                    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom: 20px;">
                      ${itemsHtml}
                    </table>
                    
                    <!-- Order Summary -->
                    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #FBFBFB; padding: 20px; border-radius: 8px;">
                      <tr>
                        <td style="font-family: sans-serif; font-size: 14px; color: #666666; padding-bottom: 8px;">Estimated Shipping</td>
                        <td style="font-family: sans-serif; font-size: 14px; color: #111111; text-align: right; padding-bottom: 8px; font-weight: bold;">₱2,545.00</td>
                      </tr>
                      <tr style="border-top: 1px solid #EAEAEA;">
                        <td style="font-family: sans-serif; font-size: 14px; color: #111111; font-weight: bold; padding-top: 12px;">Total Paid</td>
                        <td style="font-family: sans-serif; font-size: 18px; color: #111111; font-weight: bold; text-align: right; padding-top: 12px;">₱${totalAmount}</td>
                      </tr>
                    </table>
                    
                    <hr style="border: 0; border-top: 1px solid #EAEAEA; margin: 30px 0;"/>
                    
                    <!-- Shipping Address -->
                    <table border="0" cellpadding="0" cellspacing="0" width="100%">
                      <tr>
                        <td style="vertical-align: top; width: 100%;">
                          <h3 style="margin: 0 0 10px 0; font-family: sans-serif; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #777777;">Shipping Destination</h3>
                          <p style="margin: 0; font-family: sans-serif; font-size: 14px; color: #555555; line-height: 1.6;">
                            ${address}
                          </p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                
                <!-- Footer -->
                <tr>
                  <td style="padding: 30px; text-align: center; background-color: #F5F5F5; border-top: 1px solid #EAEAEA;">
                    <p style="margin: 0; font-family: sans-serif; font-size: 11px; color: #888888; line-height: 1.5;">
                      &copy; 2026 BoDu Atelier. All Rights Reserved.<br/>
                      This email was sent to ${email} regarding your purchase.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    // Check SMTP configurations
    if (!smtpUser || !smtpPass) {
      console.log("\n=======================================================");
      console.log("             SMTP CREDENTIALS MISSING (MOCK MODE)      ");
      console.log("=======================================================");
      console.log(`To: ${email}`);
      console.log(`Subject: ${subject}`);
      console.log(`Order ID: #ORD-${orderId}`);
      console.log(`Total: ₱${totalAmount}`);
      console.log(`Address:\n${address.replace(/<br\/>/g, "\n")}`);
      console.log(`Items:\n${orderDetails?.items?.map((i: any) => ` - ${i.quantity}x ${i.name}`).join("\n")}`);
      console.log("=======================================================\n");

      return NextResponse.json({
        success: true,
        mock: true,
        message: "Email logged successfully to server console. To receive real emails on Gmail, set SMTP_USER and SMTP_PASSWORD in .env.local",
      });
    }

    // Initialize transporter
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true, // true for 465, false for other ports
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    // Send mail
    const mailOptions = {
      from: `"BoDu Atelier" <${smtpUser}>`,
      to: email,
      subject: subject || "Order Confirmed - BoDu Atelier",
      html: htmlContent,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`[Email Service] Confirmation email sent successfully to ${email}. Message ID: ${info.messageId}`);

    return NextResponse.json({
      success: true,
      message: "Order confirmation email sent successfully!",
      messageId: info.messageId,
    });
  } catch (error: any) {
    console.error("[Email Service] Failed to send email:", error);
    return NextResponse.json(
      { error: "Email delivery failed", details: error.message || error },
      { status: 500 }
    );
  }
}
