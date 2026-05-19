use skillsharedb;

CREATE TRIGGER trg_AfterBooking
ON Bookings
AFTER INSERT
AS
BEGIN
    PRINT 'New Booking Inserted Successfully';
END;