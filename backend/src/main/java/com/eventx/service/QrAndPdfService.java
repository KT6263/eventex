package com.eventx.service;

import com.eventx.entity.Ticket;
import com.google.zxing.BarcodeFormat;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.stereotype.Service;
import java.io.ByteArrayOutputStream;
import java.util.Base64;

@Service
public class QrAndPdfService {

    public String generateQrBase64(String ticketReference) {
        try {
            QRCodeWriter writer = new QRCodeWriter();
            BitMatrix matrix = writer.encode(ticketReference, BarcodeFormat.QR_CODE, 260, 260);
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            MatrixToImageWriter.writeToStream(matrix, "PNG", out);
            return "data:image/png;base64," + Base64.getEncoder().encodeToString(out.toByteArray());
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate QR code", e);
        }
    }

    public byte[] generateTicketPdf(Ticket ticket) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document doc = new Document(PageSize.A5.rotate());
            PdfWriter.getInstance(doc, out);
            doc.open();

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 20);
            Font subFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12);
            Font bodyFont = FontFactory.getFont(FontFactory.HELVETICA, 11);

            doc.add(new Paragraph("EVENTX DIGITAL E-TICKET", titleFont));
            doc.add(new Paragraph(" "));
            doc.add(new Paragraph("Event: " + ticket.getBooking().getEvent().getTitle(), subFont));
            doc.add(new Paragraph("Venue: " + ticket.getBooking().getEvent().getVenue() + ", " + ticket.getBooking().getEvent().getCity(), bodyFont));
            doc.add(new Paragraph("Date & Time: " + ticket.getBooking().getEvent().getEventDate() + " at " + ticket.getBooking().getEvent().getEventTime(), bodyFont));
            doc.add(new Paragraph("Attendee: " + ticket.getBooking().getUser().getName(), bodyFont));
            doc.add(new Paragraph("Ticket Tier: " + ticket.getTicketType().getTicketName(), bodyFont));
            doc.add(new Paragraph("Booking Ref: " + ticket.getBooking().getBookingReference(), bodyFont));
            doc.add(new Paragraph("Ticket Ref: " + ticket.getTicketReference(), subFont));
            doc.add(new Paragraph("Status: " + ticket.getTicketStatus(), bodyFont));

            String base64Data = ticket.getQrCode().split(",")[1];
            byte[] qrBytes = Base64.getDecoder().decode(base64Data);
            Image qrImage = Image.getInstance(qrBytes);
            qrImage.scaleToFit(130, 130);
            doc.add(qrImage);

            doc.close();
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate PDF ticket", e);
        }
    }
}
