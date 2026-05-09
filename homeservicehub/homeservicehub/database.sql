-- ============================================
-- HomeServiceHub Database Setup
-- Run this in Railway's Query tab
-- ============================================

CREATE TABLE Location (
    LocationID   INT PRIMARY KEY AUTO_INCREMENT,
    StreetName   VARCHAR(255) NOT NULL,
    City         VARCHAR(100) NOT NULL,
    ZipCode      VARCHAR(10)  NOT NULL,
    AptNum       INT
);

CREATE TABLE User (
    UserID       INT PRIMARY KEY AUTO_INCREMENT,
    FirstName    VARCHAR(100) NOT NULL,
    LastName     VARCHAR(100) NOT NULL,
    UserName     VARCHAR(100) NOT NULL UNIQUE,
    Email        VARCHAR(255) NOT NULL UNIQUE,
    PhoneNumber  VARCHAR(20),
    Payment      VARCHAR(100),
    PasswordHash VARCHAR(255) NOT NULL
);

CREATE TABLE Services (
    ServiceID          INT PRIMARY KEY AUTO_INCREMENT,
    ServiceDescription VARCHAR(255) NOT NULL
);

CREATE TABLE ServiceHistory (
    ServiceDoneID INT PRIMARY KEY AUTO_INCREMENT,
    ServiceID     INT NOT NULL,
    When_Date     DATE NOT NULL,
    Rating        INT CHECK (Rating BETWEEN 1 AND 5),
    Comment       VARCHAR(500),
    FOREIGN KEY (ServiceID) REFERENCES Services(ServiceID)
);

CREATE TABLE Client (
    ClientID       INT PRIMARY KEY,
    ServiceHistory INT,
    Location       INT NOT NULL,
    FOREIGN KEY (ClientID)       REFERENCES User(UserID),
    FOREIGN KEY (ServiceHistory) REFERENCES ServiceHistory(ServiceDoneID),
    FOREIGN KEY (Location)       REFERENCES Location(LocationID)
);

CREATE TABLE ServiceProvider (
    ServiceProviderID INT PRIMARY KEY,
    ServiceProvided   INT NOT NULL,
    ServiceHistory    INT,
    AboutMe           VARCHAR(500),
    Rating            INT CHECK (Rating BETWEEN 1 AND 5),
    Location          INT NOT NULL,
    Radius            INT NOT NULL,
    FOREIGN KEY (ServiceProviderID) REFERENCES User(UserID),
    FOREIGN KEY (ServiceProvided)   REFERENCES Services(ServiceID),
    FOREIGN KEY (ServiceHistory)    REFERENCES ServiceHistory(ServiceDoneID),
    FOREIGN KEY (Location)          REFERENCES Location(LocationID)
);

CREATE TABLE ServiceRequest (
    RequestID   INT PRIMARY KEY AUTO_INCREMENT,
    ClientID    INT NOT NULL,
    ServiceID   INT NOT NULL,
    When_Date   DATE NOT NULL,
    Description VARCHAR(500),
    FOREIGN KEY (ClientID)  REFERENCES Client(ClientID),
    FOREIGN KEY (ServiceID) REFERENCES Services(ServiceID)
);

CREATE TABLE Booking (
    RequestID         INT NOT NULL,
    ServiceProviderID INT NOT NULL,
    When_Date         DATE NOT NULL,
    PRIMARY KEY (RequestID, ServiceProviderID),
    FOREIGN KEY (RequestID)         REFERENCES ServiceRequest(RequestID),
    FOREIGN KEY (ServiceProviderID) REFERENCES ServiceProvider(ServiceProviderID)
);

-- ============================================
-- Sample Data
-- All passwords are: test123
-- ============================================

INSERT INTO Location (StreetName, City, ZipCode, AptNum) VALUES
('123 Main St',    'McAllen',  '78501', NULL),
('456 Oak Ave',    'Edinburg', '78539', 102),
('789 Pine Rd',    'Mission',  '78572', NULL),
('321 Elm St',     'Pharr',    '78577', 205),
('555 Birch Blvd', 'McAllen',  '78504', NULL);

INSERT INTO Services (ServiceDescription) VALUES
('Plumbing'),
('Electrical'),
('HVAC / Air Conditioning'),
('Landscaping'),
('House Cleaning');

-- bcrypt hash of 'test123'
INSERT INTO User (FirstName, LastName, UserName, Email, PhoneNumber, Payment, PasswordHash) VALUES
('Ryan',     'Salinas',   'RAE',     'ryan@email.com',     '9561110003', 'Credit', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
('Emiliano', 'Bocanegra', 'emiB',    'emiliano@email.com', '9561110002', 'PayPal', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
('Aaron',    'Guerrero',  'aaronG',  'aaron@email.com',    '9561110001', 'Credit', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
('Maria',    'Lopez',     'mariaL',  'maria@email.com',    '9561110004', 'Venmo',  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
('Carlos',   'Reyes',     'carlosR', 'carlos@email.com',   '9561110005', 'Credit', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

INSERT INTO ServiceHistory (ServiceID, When_Date, Rating, Comment) VALUES
(1, '2024-09-15', 5, 'Excellent plumbing work, very professional.'),
(3, '2024-10-02', 4, 'Fixed the A/C quickly, fair price.'),
(5, '2024-10-20', 5, 'Spotless job, highly recommend.');

INSERT INTO Client (ClientID, ServiceHistory, Location) VALUES
(1, 1, 1),
(2, 2, 2),
(3, NULL, 3);

INSERT INTO ServiceProvider (ServiceProviderID, ServiceProvided, ServiceHistory, AboutMe, Rating, Location, Radius) VALUES
(4, 1, 1, 'Licensed plumber with 10 years experience in RGV.', 5, 4, 30),
(5, 3, 2, 'HVAC certified technician, same-day service available.', 4, 5, 25);

INSERT INTO ServiceRequest (ClientID, ServiceID, When_Date, Description) VALUES
(1, 1, '2024-11-01', 'Leaking pipe under kitchen sink.'),
(2, 3, '2024-11-05', 'A/C unit not cooling properly.'),
(3, 5, '2024-11-10', 'Need full house cleaning before move-in.');

INSERT INTO Booking (RequestID, ServiceProviderID, When_Date) VALUES
(1, 4, '2024-11-03'),
(2, 5, '2024-11-06');
