# CMLB – Computer Laboratory Monitoring System

A desktop-based system designed to help manage and monitor computer laboratory activities, students, attendance, violations, and reports.

---

## 📥 Installation

### Windows

1. Go to the **[Releases](../../releases)** section of this repository.
2. Download the latest **CMLB Setup.exe**.
3. Double-click the downloaded installer.
4. Follow the installation instructions.
5. A **CMLB** shortcut will be created on your Desktop.
6. Double-click the shortcut to launch CMLB.
7. Log in using your assigned account.

> **Note:** Windows may display a security warning for applications downloaded from the internet. Only install CMLB if the installer was obtained from this official repository or an authorized administrator.

---

## 💻 System Requirements

* Windows 10 or Windows 11
* 4 GB RAM or higher
* 500 MB available storage
* Internet/network connection
* Active CMLB server connection

---

## 🚀 Features

* 📊 Dashboard
* 👨‍🎓 Student Management
* 🕐 Attendance Monitoring
* ⚠️ Violation Management
* 📄 Reports
* 👤 User Management
* ⚙️ System Settings

> Available features depend on the user's account permissions.

---

## 🔄 Updating CMLB

CMLB supports automatic application updates through GitHub Releases.

When a new version is available:

1. Open CMLB.
2. CMLB checks for available updates.
3. If an update is available, it will be downloaded automatically.
4. A notification will appear when the update is ready.
5. Click **Restart Now** to install the update.

> **Important:** Do not uninstall CMLB when updating.

---

## 🛠️ Troubleshooting

### CMLB Does Not Open

Try the following:

1. Close CMLB.
2. Restart your computer.
3. Open CMLB again.

### Login Does Not Work

Check the following:

* Username
* Password
* Internet/network connection
* CMLB server availability

If the problem continues, contact the system administrator.

### CMLB Cannot Connect to the Server

Make sure:

* Your computer is connected to the internet/network.
* The CMLB server is running.
* Your network connection is working.
* The server is accessible from your computer.

Contact the system administrator if the issue persists.

---

## 🗑️ Uninstalling CMLB

To uninstall CMLB:

1. Open **Windows Settings**.
2. Go to **Apps → Installed apps**.
3. Search for **CMLB**.
4. Click the **⋮** menu.
5. Select **Uninstall**.
6. Follow the instructions provided by Windows.

---

## 👨‍💻 Developer Setup

### Requirements

* Node.js
* npm
* Git
* Electron

### Clone the Repository

```bash
git clone https://github.com/ivantrapero/comlab_violation_monitoring.git
```

### Enter the Project Folder

```bash
cd comlab_violation_monitoring
```

### Install Dependencies

```bash
npm install
```

### Run Development Mode

```bash
npm run dev:electron
```

### Build the Desktop Application

```bash
npm run build:electron
```

The generated installer will be located in:

```text
release/
```

---

## 📁 Project Structure

```text
rules_regulations/
│
├── electron/
│   └── main.cjs
│
├── public/
│
├── src/
│
├── dist/
│
├── package.json
├── package-lock.json
└── README.md
```

---

## 🔐 Security

* Do not share your CMLB username or password.
* Only download CMLB from the official repository or an authorized administrator.
* Keep your CMLB application updated.
* Do not modify application files manually.

---

## 📌 Version

**Current Version:** 1.0.0

---

## 🔗 Repository

[View CMLB on GitHub](https://github.com/ivantrapero/comlab_violation_monitoring)

---

## 👨‍💻 CMLB

**Computer Laboratory Monitoring System**

Developed for computer laboratory monitoring and management.
