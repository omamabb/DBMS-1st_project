use skillsharedb;
ALTER TABLE Lessons ADD MaxSeats INT DEFAULT 10;

 

CREATE PROCEDURE sp_SecureBooking
    @LessonID INT,
    @StudentID INT
AS
BEGIN
    
    SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;

   
    BEGIN TRANSACTION;

    BEGIN TRY
        DECLARE @CurrentCount INT;
        DECLARE @MaxSeats INT;

        
        SELECT @MaxSeats = MaxSeats FROM Lessons WHERE LessonID = @LessonID;
        
        
        SELECT @CurrentCount = COUNT(*) FROM Bookings WHERE LessonID = @LessonID;

        
        IF @CurrentCount < @MaxSeats
        BEGIN
            INSERT INTO Bookings (LessonID, StudentID, BookingStatus, BookingDate)
            VALUES (@LessonID, @StudentID, 'Pending', GETDATE());

            
            COMMIT TRANSACTION;
            PRINT 'Success: Booking Confirmed';
        END
        ELSE
        BEGIN
            
            ROLLBACK TRANSACTION;
            RAISERROR('No seats available for this lesson.', 16, 1);
        END
    END TRY
    BEGIN CATCH
        
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR(@ErrorMessage, 16, 1);
    END CATCH
END;
EXEC sp_SecureBooking 
    @LessonID = 3,
    @StudentID = 1;


select * from Lessons;
select* from Users;
select * from Skills;
UPDATE Lessons SET MaxSeats = 0 WHERE LessonID = 2;