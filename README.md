# 🌆 Smart City Surveillance (SCS)

> 🚨 A **.NET 8 + Angular** full-stack system for managing facilities, cameras, incidents, and security staff in a smart city context.

---

## ⚡ Technologies

* ⚙️ **Angular 20**
* 🎨 **Bootstrap 5 + SCSS**
* 🔗 **Angular Router** (lazy routes, guards, role-based access)
* 📡 **HttpClient** → integrated with JWT from backend
* 🧪 **Jasmine + Karma + TestBed** → unit testing
---

## ▶️ Run Frontend
1. Install dependencies:

   ```bash
   npm install
   ```

2. Start development server:

   ```bash
   ng serve
   ```

   👉 App runs on **[http://localhost:4200/](http://localhost:4200/) by default**
---

## 🧪 Testing

Run all frontend unit tests:

```bash
npm run test
```

---

## 🔐 Role-Based Access Control (RBAC)

| Role            | Permissions ✅                                                                 |
|-----------------|--------------------------------------------------------------------------------|
| 👨‍💼 **Operator**     | • View **all Facilities** <br> • View **all Incidents** <br> • Stream **all Cameras** <br> • **Report Incidents** |
| 👮 **Security Guard** | • Stream **only assigned Cameras** <br> • **Upload Attachments** for assigned Incidents <br> • View **only assigned Attachments** |
| 🚫 **Unauthorized**  | • Redirected automatically to **`/unauthorized`** page 🚷 |



## 📦 Components & Features  

Here are the main **Angular UI Modules** in **Smart City Surveillance (SCS) Frontend**:  

---

### 🏠 **HomeComponent**  
✨ Entry point with a **welcome message** and basic navigation.  

---

### 🔑 **LoginComponent**  
🔹 Staff login form using **staffNumber**.  
🔹 Handles authentication and redirects authenticated users.  

---

### 🚫 **UnauthorizedComponent**  
🚷 Displays **Access Denied** message.  
🔹 Redirect target for unauthorized routes.  

---

### 🏢 **FacilityDashboard** / **FacilityCard**  
🏬 Displays list of **facilities**.  
📌 FacilityCard shows:  
- **Facility name**  
- **Address**  
- **Camera count**  

---

### 🎥 **CameraListByFacility** / **CameraListByStaff**  
📷 List of cameras either:  
- By **Facility**  
- By **Assigned Staff**  

---

### 📡 **HlsPlayerComponent** / **ReportIncidentModalComponent**  
🎞️ Video streaming with **HLS.js** integration.  
📝 Operators can **report incidents** directly from the camera view.  

---

### 🚨 **IncidentDashboardComponent**  
📊 Displays **incident table** with:  
- Camera  
- Type  
- Instruction  
- Created Date  
- **Status**: 🔶 Assigning Staff / ✅ Dispatched  

---

### 📋 **IncidentDetailComponent** / **IncidentAttachmentGridComponent**  
🕵️ Shows **detailed incident info**.  
📎 Attachment Grid allows:  
- Listing all **attachments**  
- SecurityGuard to **upload images/videos ≤ 10MB**
