# College-Event-and-Resource-Management-System


Database code to Create DB

```sql
-- 1. Create the Database
CREATE DATABASE IF NOT EXISTS unievent_db;
USE unievent_db;

-- Table: users for auth and login
CREATE TABLE IF NOT EXISTS users (
    id INT(11) AUTO_INCREMENT PRIMARY KEY,
    role VARCHAR(20) NOT NULL,
    fullname VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ;

-- Table: COLLEGE_DEPARTMENT
CREATE TABLE IF NOT EXISTS COLLEGE_DEPARTMENT (
    DeptID INT AUTO_INCREMENT,
    DeptName VARCHAR(100) NOT NULL,
    HOD_Name VARCHAR(100),
    OfficeLocation VARCHAR(255),
    Contact VARCHAR(50),
    PRIMARY KEY (DeptID)
) ENGINE=InnoDB;

-- Table: LOCATION
CREATE TABLE IF NOT EXISTS LOCATION (
    LocationID INT AUTO_INCREMENT,
    LocationName VARCHAR(100) NOT NULL,
    Capacity INT,
    BuildingName VARCHAR(100),
    Address VARCHAR(255),
    LocationType VARCHAR(50),
    PRIMARY KEY (LocationID)
) ;

-- Table: ORGANIZER
CREATE TABLE IF NOT EXISTS ORGANIZER (
    OrganizerID INT AUTO_INCREMENT,
    Name VARCHAR(100) NOT NULL,
    ContactEmail VARCHAR(100) NOT NULL UNIQUE,
    Phone VARCHAR(20),
    Department VARCHAR(100),
    Role VARCHAR(50),
    UserID INT(11), 
    PRIMARY KEY (OrganizerID),
    FOREIGN KEY (UserID) REFERENCES users(id)
        ON DELETE SET NULL ON UPDATE CASCADE
) ;

-- Table: STUDENT
CREATE TABLE IF NOT EXISTS STUDENT (
    StudentID INT AUTO_INCREMENT,
    FirstName VARCHAR(50) NOT NULL,
    LastName VARCHAR(50) NOT NULL,
    Email VARCHAR(100) NOT NULL UNIQUE,
    Major VARCHAR(100),
    Year INT,
    EnrollmentStatus VARCHAR(50),
    UserID INT(11),
    PRIMARY KEY (StudentID),
    FOREIGN KEY (UserID) REFERENCES users(id)
        ON DELETE SET NULL ON UPDATE CASCADE
) ;

-- Table: STAFF
CREATE TABLE IF NOT EXISTS STAFF (
    StaffID INT AUTO_INCREMENT,
    FirstName VARCHAR(50) NOT NULL,
    LastName VARCHAR(50) NOT NULL,
    Email VARCHAR(100) NOT NULL UNIQUE,
    Phone VARCHAR(20),
    DeptID INT,
    UserID INT(11),
    PRIMARY KEY (StaffID),
    FOREIGN KEY (DeptID) REFERENCES COLLEGE_DEPARTMENT(DeptID) 
        ON DELETE SET NULL ON UPDATE CASCADE,
    FOREIGN KEY (UserID) REFERENCES users(id)
        ON DELETE SET NULL ON UPDATE CASCADE
) ;

-- Table: EVENT
CREATE TABLE IF NOT EXISTS EVENT (
    EventID INT AUTO_INCREMENT,
    EventName VARCHAR(150) NOT NULL,
    EventType VARCHAR(50),
    StartDate DATE,
    EndDate DATE,
    Location VARCHAR(100), 
    Description TEXT,
    ExpectedAttendance INT,
    Status VARCHAR(50),
    backgroundLink VARCHAR(255),
    posterLink VARCHAR(255),
    OrganizerID INT, 
    CollegeDeptID INT, 
    PRIMARY KEY (EventID),
    FOREIGN KEY (OrganizerID) REFERENCES ORGANIZER(OrganizerID)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    FOREIGN KEY (CollegeDeptID) REFERENCES COLLEGE_DEPARTMENT(DeptID)
        ON DELETE SET NULL ON UPDATE CASCADE
) ;

-- Table: RESOURCE
CREATE TABLE IF NOT EXISTS RESOURCE (
    ResourceID INT AUTO_INCREMENT,
    ResourceName VARCHAR(100) NOT NULL,
    ResourceType VARCHAR(50),
    Model VARCHAR(100),
    SerialNumber VARCHAR(100) UNIQUE,
    Status VARCHAR(50),
    LocationID INT, 
    DeptID INT,
    PRIMARY KEY (ResourceID),
    FOREIGN KEY (LocationID) REFERENCES LOCATION(LocationID)
        ON DELETE SET NULL ON UPDATE CASCADE,
    FOREIGN KEY (DeptID) REFERENCES COLLEGE_DEPARTMENT(DeptID)
        ON DELETE SET NULL ON UPDATE CASCADE
) ;

-- Table: PARTICIPANT
CREATE TABLE IF NOT EXISTS PARTICIPANT (
    ParticipantID INT AUTO_INCREMENT,
    EventID INT NOT NULL,
    StudentID INT NOT NULL, 
    RegistrationDate DATE,
    PaymentStatus VARCHAR(50),
    PRIMARY KEY (ParticipantID),
    FOREIGN KEY (EventID) REFERENCES EVENT(EventID)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (StudentID) REFERENCES STUDENT(StudentID)
        ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY unique_participation (EventID, StudentID) 
) ;

-- Table: BOOKING
CREATE TABLE IF NOT EXISTS BOOKING (
    BookingID INT AUTO_INCREMENT,
    BookingDate DATE NOT NULL,
    StartTime TIME NOT NULL,
    EndTime TIME NOT NULL,
    Purpose VARCHAR(255),
    Status VARCHAR(50),
    EventID INT,
    ResourceID INT NOT NULL,
    RequestedByID INT, 
    PRIMARY KEY (BookingID),
    FOREIGN KEY (EventID) REFERENCES EVENT(EventID)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (ResourceID) REFERENCES RESOURCE(ResourceID)
        ON DELETE RESTRICT ON UPDATE CASCADE, -- Prevent deleting a resource that is booked
    FOREIGN KEY (RequestedByID) REFERENCES STAFF(StaffID)
        ON DELETE SET NULL ON UPDATE CASCADE
) ;
```

## Entity-Relationship (ER) Diagram

Below is the conceptual Entity-Relationship diagram for the underlying database, automatically tracing the foreign key linkages across tables.

```mermaid
erDiagram
    users {
        int id PK
        string role
        string fullname
        string email
        string password
        timestamp created_at
    }
    COLLEGE_DEPARTMENT {
        int DeptID PK
        string DeptName
        string HOD_Name
        string OfficeLocation
        string Contact
    }
    LOCATION {
        int LocationID PK
        string LocationName
        int Capacity
        string BuildingName
        string Address
        string LocationType
    }
    ORGANIZER {
        int OrganizerID PK
        string Name
        string ContactEmail
        string Phone
        string Department
        string Role
        int UserID FK
    }
    STUDENT {
        int StudentID PK
        string FirstName
        string LastName
        string Email
        string Major
        int Year
        string EnrollmentStatus
        int UserID FK
    }
    STAFF {
        int StaffID PK
        string FirstName
        string LastName
        string Email
        string Phone
        int DeptID FK
        int UserID FK
    }
    EVENT {
        int EventID PK
        string EventName
        string EventType
        date StartDate
        date EndDate
        string Location
        string Description
        int ExpectedAttendance
        string Status
        string backgroundLink
        string posterLink
        int OrganizerID FK
        int CollegeDeptID FK
    }
    RESOURCE {
        int ResourceID PK
        string ResourceName
        string ResourceType
        string Model
        string SerialNumber
        string Status
        int LocationID FK
        int DeptID FK
    }
    PARTICIPANT {
        int ParticipantID PK
        int EventID FK
        int StudentID FK
        date RegistrationDate
        string PaymentStatus
    }
    BOOKING {
        int BookingID PK
        date BookingDate
        time StartTime
        time EndTime
        string Purpose
        string Status
        int EventID FK
        int ResourceID FK
        int RequestedByID FK
    }

    users ||--o| ORGANIZER : "has profile"
    users ||--o| STUDENT : "has profile"
    users ||--o| STAFF : "has profile"
    
    COLLEGE_DEPARTMENT ||--o{ STAFF : "employs"
    ORGANIZER ||--o{ EVENT : "manages"
    COLLEGE_DEPARTMENT ||--o{ EVENT : "associated with"
    
    LOCATION ||--o{ RESOURCE : "houses"
    COLLEGE_DEPARTMENT ||--o{ RESOURCE : "owns"
    
    EVENT ||--o{ PARTICIPANT : "includes"
    STUDENT ||--o{ PARTICIPANT : "registers for"
    
    EVENT ||--o{ BOOKING : "requires context"
    RESOURCE ||--o{ BOOKING : "allocates"
    STAFF ||--o{ BOOKING : "requests"
```


