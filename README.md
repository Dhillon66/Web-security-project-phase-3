1. Project Overview (Words to Copy)

This project is Phase 3 of the Secure HTTPS Server assignment. In this phase, I enhanced the existing authentication system by adding a secure user dashboard, input validation, output encoding, and AES-256 encryption. The goal of this phase was to protect user information against common web vulnerabilities such as XSS, injection attacks, insecure data storage, and outdated dependencies. I also implemented GitHub security automation and updated third-party libraries to improve overall application security.

2. Input Validation

I implemented strong input validation using express-validator and validator.
Validation rules include:

Name must be 3–50 alphabetic characters

Email must follow standard email format and is normalized

Bio is limited to 500 characters, no HTML tags, and restricted special characters

This prevents malicious inputs and blocks attempts at XSS or injection attacks. All fields are sanitized before being stored or processed.

3. Output Encoding 

To prevent XSS (Cross-Site Scripting), I applied output encoding using EJS’s automatic escaping mechanism. Whenever user-generated data is displayed, it is rendered using:

<%= %>


which escapes HTML characters and prevents scripts from executing in the browser. This ensures that even if malicious content enters the system, it cannot run on the dashboard.

4. Encryption     

I implemented AES-256-GCM encryption for sensitive user fields such as email and bio. Encryption is handled in the crypto.js utility using:

A 32-byte key (64 hex characters) loaded from .env

A random IV for each encrypted value

An authentication tag to prevent tampering

Data is encrypted at rest in MongoDB, and HTTPS ensures that data is encrypted during transmission. This fulfills encryption requirements for both storage and transport.

5. Testing & Vulnerability Prevention 

I tested the system against XSS and injection attacks by entering malicious payloads such as:

<script>alert('XSS')</script>
' OR '1'='1


Input validation blocked these attempts, and output encoding ensured that no scripts were executed. I also viewed encrypted fields directly in MongoDB to confirm that plaintext data is never stored.

6. Dependency Management 

I ran npm audit to identify security vulnerabilities and updated outdated packages. To automate security checks, I added a GitHub Actions workflow that:

Installs dependencies

Runs npm audit automatically

Alerts me to vulnerabilities

This improves long-term maintainability and reduces the risk of deploying insecure dependencies.

7. How to Run the Project 

Clone the repository

Run npm install

Create a .env file with the required keys

Add SSL certificates to the cert/ folder

Start the server using:

npm run dev


Visit https://localhost:3001

8. Lessons Learned 

In this phase, I learned the importance of layering security techniques instead of relying on a single defense. Input validation alone is not enough, and pairing it with output encoding provides strong protection against XSS attacks. I also learned how to properly use AES-256-GCM encryption and the importance of managing encryption keys securely. Working with HTTPS and secure cookies helped me understand how browsers handle encrypted sessions. Additionally, using GitHub Actions taught me how automation improves long-term dependency security and minimizes the risk of vulnerabilities going unnoticed.