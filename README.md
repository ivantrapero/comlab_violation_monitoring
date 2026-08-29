# CMLB – Computer Laboratory Monitoring System

A desktop-based application designed to help manage and monitor computer laboratory activities, students, attendance, violations, and reports.

---

## 📥 Download & Installation

### Windows

Download the latest version of CMLB from the official GitHub Release:

**[Download CMLB – Latest Release](../../releases/latest)**

### Installation Steps

1. Open the **Latest Release** page.
2. Download **`CMLB Setup 1.0.0.exe`**.
3. Once the download is complete, double-click the installer.
4. Follow the installation instructions.
5. CMLB will create a shortcut on your Desktop.
6. Double-click the **CMLB** shortcut to launch the application.
7. Log in using your assigned account.

> **Note:** Windows may display a security warning because CMLB is distributed through the internet. Only install the application if you downloaded it from this official repository or received it from an authorized administrator.

---

## 💻 System Requirements

* Windows 10 or Windows 11
* 4 GB RAM or higher
* 500 MB available storage
* Internet/network connection
* Access to the CMLB server

---

## 🚀 Features

* 📊 **Dashboard** – Overview of laboratory activities and records
* 👨‍🎓 **Student Management** – Manage student information
* 🕐 **Attendance Monitoring** – Monitor laboratory attendance
* ⚠️ **Violation Management** – Record and manage laboratory violations
* 📄 **Reports** – Generate and view system reports
* 👤 **User Management** – Manage authorized system users
* ⚙️ **System Settings** – Configure system options

> Available features may depend on the user's account permissions.

---

## 🔄 Application Updates

CMLB supports automatic updates through GitHub Releases.

When a new version is available:

1. Open CMLB.
2. CMLB checks for available updates.
3. If an update is available, it will be downloaded.
4. A notification will appear when the update is ready.
5. Select **Restart Now** to install the update.

> **Important:** Do not uninstall CMLB when updating. Use the application's update process.

---

## 🛠️ Troubleshooting

### CMLB Does Not Open

Try the following:

1. Close CMLB.
2. Restart your computer.
3. Launch CMLB again.

If the problem continues, contact the system administrator.

### Login Does Not Work

Check the following:

* Username
* Password
* Internet/network connection
* CMLB server availability

If the issue continues, contact the system administrator.

### CMLB Cannot Connect to the Server

Make sure:

* Your computer is connected to the internet/network.
* The CMLB server is running.
* Your network connection is working.
* The server is accessible from your computer.

---

## 🗑️ Uninstalling CMLB

To uninstall CMLB:

1. Open **Windows Settings**.
2. Go to **Apps → Installed apps**.
3. Search for **CMLB**.
4. Click the **⋮** menu.
5. Select **Uninstall**.
6. Follow the Windows instructions.

> Do not manually delete CMLB application files. Use the Windows uninstall option.

---

## 👨‍💻 Developer Setup

### Requirements

* [Node.js](https://nodejs.org/)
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

The generated installer will be available in:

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
* Only download CMLB from the official GitHub repository or an authorized administrator.
* Keep the application updated.
* Do not modify CMLB application files manually.

---

## 📌 Current Version

**v1.0.0**

**Release:** [CMLB v1.0.0](../../releases/tag/v1.0.0)

---

## 🔗 Repository

[GitHub Repository](https://github.com/ivantrapero/comlab_violation_monitoring)

---

## 👨‍💻 CMLB

**Computer Laboratory Monitoring System**

A desktop application for computer laboratory monitoring and management.
