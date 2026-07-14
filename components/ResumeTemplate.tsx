import {
  Document,
  Font,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import type { PublicResumeData } from "@/lib/schema";

Font.register({
  family: "Sarabun",
  fonts: [
    {
      src: "https://cdn.jsdelivr.net/npm/@fontsource/sarabun@5.0.0/files/sarabun-thai-400-normal.woff",
      fontWeight: 400,
    },
    {
      src: "https://cdn.jsdelivr.net/npm/@fontsource/sarabun@5.0.0/files/sarabun-thai-700-normal.woff",
      fontWeight: 700,
    },
  ],
});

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
  logo: {
    width: 72,
    height: 42,
    objectFit: "contain",
  },
  photo: {
    width: 72,
    height: 88,
    objectFit: "cover",
    borderRadius: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: 700,
    marginBottom: 4,
  },
  infoLine: {
    marginBottom: 2,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 700,
    marginTop: 10,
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
  footerRight: {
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
  logoPath?: string;
}

export function ResumeTemplateDocument({
  data,
  logoPath = "/logo-placeholder.svg",
}: ResumeTemplateProps) {
  const { personalInfo } = data;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.headerRow}>
          <Image src={logoPath} style={styles.logo} />
          {personalInfo.photoUrl ? (
            <Image src={personalInfo.photoUrl} style={styles.photo} />
          ) : (
            <View style={styles.photo} />
          )}
        </View>

        <Text style={styles.name}>ชื่อ: {personalInfo.fullName}</Text>
        {personalInfo.age != null && (
          <Text style={styles.infoLine}>อายุ: {personalInfo.age}</Text>
        )}
        {personalInfo.address ? (
          <Text style={styles.infoLine}>ที่อยู่: {personalInfo.address}</Text>
        ) : null}
        {personalInfo.position ? (
          <Text style={styles.infoLine}>ตำแหน่ง: {personalInfo.position}</Text>
        ) : null}

        {data.education.length > 0 && (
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
        )}

        {data.skills.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>ทักษะ</Text>
            <Bullets items={data.skills} />
          </>
        )}

        {!data.isFreshGraduate && data.workExperience.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>ประสบการณ์ทำงาน</Text>
            {data.workExperience.map((work, i) => (
              <View key={i} style={styles.workBlock}>
                <Text>
                  ระยะเวลา: {work.startDate}
                  {work.endDate ? ` – ${work.endDate}` : work.isCurrent ? " – ปัจจุบัน" : ""}
                </Text>
                {work.company ? <Text>ชื่อบริษัท: {work.company}</Text> : null}
                {work.position ? <Text>ตำแหน่ง: {work.position}</Text> : null}
                {work.responsibilities.length > 0 && (
                  <>
                    <Text>รายละเอียดการทำงาน:</Text>
                    <Bullets items={work.responsibilities} />
                  </>
                )}
              </View>
            ))}
          </>
        )}

        {data.languages.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>ภาษา</Text>
            {data.languages.map((lang, i) => (
              <Text key={i}>
                {lang.language}
                {lang.level ? ` — ${lang.level}` : ""}
              </Text>
            ))}
          </>
        )}

        {data.certificates.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>ใบรับรอง</Text>
            <Bullets items={data.certificates} />
          </>
        )}

        <View style={styles.footer} fixed>
          <View>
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
            <Text>เอกสารนี้จัดทำโดย Siamrajathanee Public Company Limited — Confidential</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}
