# IP Insight — GitHub Pages

เว็บตรวจสอบ Public IP และเครื่องมือเครือข่ายแบบ Static ใช้ HTML, CSS และ JavaScript เท่านั้น

## ฟีเจอร์
- ตรวจสอบ Public IP ผ่าน IPWho API
- ตรวจ IPv4 / IPv6 ผ่าน ipify
- ค้นหาข้อมูล IP อื่น (IPv4/IPv6): ประเทศ เมือง ISP องค์กร ASN พิกัด timezone
- แสดงตำแหน่ง IP โดยประมาณและลิงก์ OpenStreetMap
- ทดสอบเวลา response ของ API (ไม่ใช่ speed test)
- DNS lookup A, AAAA, MX, TXT, NS, CNAME ผ่าน Google DNS-over-HTTPS
- ข้อมูล Browser / OS / ภาษา / หน้าจอ / timezone
- ประวัติการค้นหาใน Local Storage
- คัดลอก IP / ข้อมูลทั้งหมด และ Dark/Light mode
- Responsive สำหรับมือถือ

## เปิดใช้งานบน GitHub Pages
1. สร้าง Repository ใหม่บน GitHub (เช่น `ip-insight`)
2. อัปโหลดไฟล์และโฟลเดอร์ทั้งหมดใน ZIP นี้ไปไว้ที่ root ของ repository
3. เข้า `Settings` → `Pages`
4. ใน `Build and deployment` เลือก `Deploy from a branch`
5. เลือก branch `main` และ folder `/ (root)` แล้วกด Save
6. รอ GitHub สร้างเว็บไซต์ แล้วเปิด URL ที่แสดงในหน้า Pages

ไม่ต้องใช้ Node.js, npm, build command, GitHub Actions หรือ Backend

## API ที่ใช้
- IP geolocation: `https://ipwho.is/` (ไม่ต้องใส่ API key สำหรับ endpoint พื้นฐาน; มี rate limit)
- Public IPv4/IPv6: `https://api.ipify.org/` และ `https://api6.ipify.org/`
- DNS over HTTPS: `https://dns.google/resolve`

บริการ API เป็นบุคคลที่สาม อาจมี rate limit, downtime, CORS หรือเปลี่ยนเงื่อนไขได้

## ข้อจำกัดที่ตั้งใจไม่ทำ
- ไม่มีการระบุตำแหน่ง GPS หรือที่อยู่บ้านจาก IP
- ไม่มีการตรวจ Wi-Fi password, port scan, packet capture หรือ speed test ที่แม่นยำ
- ไม่มี WebRTC IP leak test แบบรับประกันผล เพราะขึ้นกับ browser และการตั้งค่า privacy
- ไม่มีการเก็บประวัติส่วนกลางหรือบัญชีผู้ใช้
- ไม่ใส่ API secret key ใน JavaScript เพราะทุกคนเปิดดู source ได้

## ความเป็นส่วนตัว
ประวัติ lookup เก็บใน Local Storage บนอุปกรณ์/เบราว์เซอร์ของผู้ใช้ ข้อมูล lookup และ DNS query จะถูกส่งไปยัง API ภายนอกตามที่ระบุไว้ด้านบน ควรแจ้งผู้ใช้ในหน้า Privacy Policy หากเปิดให้บุคคลทั่วไปใช้งาน

## ข้อควรทราบ
GitHub Pages เป็น static hosting ไม่ใช่ backend และมีข้อจำกัดการใช้งานตามเอกสาร GitHub Pages การทำสำเนาเว็บอื่นเพื่อการศึกษา ควรเขียนโค้ดเอง ไม่คัดลอกเนื้อหา/แบรนด์ และแสดงคำชี้แจงว่าไม่เกี่ยวข้องกับต้นฉบับ
