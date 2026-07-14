import {
  Document,
  Font,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import path from "path";
import type { PublicResumeData } from "@/lib/schema";

const fontRegular = path.join(
  process.cwd(),
  "public",
  "fonts",
  "Sarabun-Regular.ttf"
);
const fontBold = path.join(
  process.cwd(),
  "public",
  "fonts",
  "Sarabun-Bold.ttf"
);

Font.register({
  family: "Sarabun",
  fonts: [
    { src: fontRegular, fontWeight: 400 },
    { src: fontBold, fontWeight: 700 },
  ],
});

Font.registerHyphenationCallback((word) => [word]);

const styles = StyleSheet.create({
  page: {
    fontFamily: "Sarabun",
    fontSize: 10,
    paddingTop: 28,
    paddingBottom: 70,
    paddingHorizontal: 36,
    color: "#1a1a1a",
    lineHeight: 1.45,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 18,
  },
  logoText: {
    fontSize: 36,
    fontWeight: 700,
    color: "#e30613",
  },
  photo: {
    width: 72,
    height: 88,
    objectFit: "cover",
  },
  photoPlaceholder: {
    width: 72,
    height: 88,
    backgroundColor: "#f3f3f3",
  },
  name: {
    fontSize: 14,
    fontWeight: 700,
    marginBottom: 4,
  },
  infoLine: {
    marginBottom: 2,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 700,
    marginTop: 12,
    marginBottom: 6,
  },
  bulletRow: {
    flexDirection: "row",
    marginBottom: 3,
    paddingLeft: 8,
  },
  bullet: {
    width: 10,
  },
  bulletText: {
    flex: 1,
  },
  workBlock: {
    marginBottom: 8,
  },
  footer: {
    position: "absolute",
    left: 36,
    right: 36,
    bottom: 18,
    borderTopWidth: 1,
    borderTopColor: "#ddd",
    paddingTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 7.5,
    color: "#444",
  },
  footerLeft: {
    width: "68%",
  },
  footerRight: {
    width: "30%",
    textAlign: "right",
  },
});

function Bullets({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <>
      {items.map((item, i) => (
        <View key={i} style={styles.bulletRow}>
          <Text style={styles.bullet}>•</Text>
          <Text style={styles.bulletText}>{item}</Text>
        </View>
      ))}
    </>
  );
}

interface ResumeTemplateProps {
  data: PublicResumeData;
}

export function ResumeTemplateDocument({ data }: ResumeTemplateProps) {
  const { personalInfo } = data;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.headerRow}>
          <Text style={styles.logoText}>SO</Text>
          {personalInfo.photoUrl ? (
            <Image src={personalInfo.photoUrl} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder} />
          )}
        </View>

        <Text style={styles.name}>ชื่อ: {personalInfo.fullName || "-"}</Text>
        {personalInfo.age != null ? (
          <Text style={styles.infoLine}>อายุ: {String(personalInfo.age)}</Text>
        ) : null}
        {personalInfo.address ? (
          <Text style={styles.infoLine}>ที่อยู่: {personalInfo.address}</Text>
        ) : null}
        {personalInfo.position ? (
          <Text style={styles.infoLine}>ตำแหน่ง: {personalInfo.position}</Text>
        ) : null}

        {data.education.length > 0 ? (
          <>
            <Text style={styles.sectionTitle}>ประวัติการศึกษา</Text>
            {data.education.map((edu, i) => (
              <View key={i} style={{ marginBottom: 4 }}>
                {edu.degree ? <Text>วุฒิ: {edu.degree}</Text> : null}
                {edu.fieldOfStudy ? <Text>สาขา: {edu.fieldOfStudy}</Text> : null}
                {edu.institution ? (
                  <Text>ชื่อสถาบัน: {edu.institution}</Text>
                ) : null}
              </View>
            ))}
          </>
        ) : null}

        {data.skills.length > 0 ? (
          <>
            <Text style={styles.sectionTitle}>ทักษะ</Text>
            <Bullets items={data.skills} />
          </>
        ) : null}

        {!data.isFreshGraduate && data.workExperience.length > 0 ? (
          <>
            <Text style={styles.sectionTitle}>ประสบการณ์ทำงาน</Text>
            {data.workExperience.map((work, i) => (
              <View key={i} style={styles.workBlock}>
                <Text>
                  ระยะเวลา: {work.startDate}
                  {work.endDate
                    ? ` – ${work.endDate}`
                    : work.isCurrent
                      ? " – ปัจจุบัน"
                      : ""}
                </Text>
                {work.company ? <Text>ชื่อบริษัท: {work.company}</Text> : null}
                {work.position ? <Text>ตำแหน่ง: {work.position}</Text> : null}
                {work.responsibilities.length > 0 ? (
                  <>
                    <Text>รายละเอียดการทำงาน:</Text>
                    <Bullets items={work.responsibilities} />
                  </>
                ) : null}
              </View>
            ))}
          </>
        ) : null}

        {data.languages.length > 0 ? (
          <>
            <Text style={styles.sectionTitle}>ภาษา</Text>
            {data.languages.map((lang, i) => (
              <Text key={i}>
                {lang.language}
                {lang.level ? ` — ${lang.level}` : ""}
              </Text>
            ))}
          </>
        ) : null}

        {data.certificates.length > 0 ? (
          <>
            <Text style={styles.sectionTitle}>ใบรับรอง</Text>
            <Bullets items={data.certificates} />
          </>
        ) : null}

        <View style={styles.footer} fixed>
          <View style={styles.footerLeft}>
            <Text>Siamrajathanee Public Company Limited | Head Office</Text>
            <Text>
              329 Moo 10 Kusonsong Samakkhi Soi 1, Old Railway Rd., Samrong,
              Phrapradang, Samutprakan 10130
            </Text>
            <Text>
              บริษัท สยามราชธานี จำกัด (มหาชน) | สำนักงานใหญ่ 329 ม.10
              ถ.ทางรถไฟสายเก่า ต.สำโรง อ.พระประแดง จ.สมุทรปราการ 10130
            </Text>
          </View>
          <View style={styles.footerRight}>
            <Text>0-2363-9300</Text>
            <Text>www.sonext.asia/it-outsourcing</Text>
            <Text>
              เอกสารนี้จัดทำโดย Siamrajathanee Public Company Limited —
              Confidential
            </Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}
