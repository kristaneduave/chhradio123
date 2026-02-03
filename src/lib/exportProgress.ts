import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { format } from "date-fns";
import type { ResidentStats, QuizStats, OverallStats } from "@/hooks/useProgressTracking";

// Generate CSV content from data
function generateCSV(headers: string[], rows: string[][]): string {
  const csvContent = [
    headers.join(","),
    ...rows.map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
    ),
  ].join("\n");

  return csvContent;
}

// Download file helper
function downloadFile(content: string | Blob, filename: string, type: string) {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Export Resident Stats as CSV
export function exportResidentStatsCSV(data: ResidentStats[]) {
  const headers = [
    "Resident Name",
    "Total Attempts",
    "Completed Quizzes",
    "Average Score (%)",
    "Last Activity",
  ];

  const rows = data.map((resident) => [
    resident.display_name,
    String(resident.total_attempts),
    String(resident.completed_quizzes),
    String(resident.average_score),
    resident.last_activity
      ? format(new Date(resident.last_activity), "yyyy-MM-dd HH:mm")
      : "Never",
  ]);

  const csv = generateCSV(headers, rows);
  const filename = `resident-progress-${format(new Date(), "yyyy-MM-dd")}.csv`;
  downloadFile(csv, filename, "text/csv;charset=utf-8;");
}

// Export Quiz Stats as CSV
export function exportQuizStatsCSV(data: QuizStats[]) {
  const headers = [
    "Quiz Title",
    "Total Attempts",
    "Completion Rate (%)",
    "Average Score (%)",
  ];

  const rows = data.map((quiz) => [
    quiz.quiz_title,
    String(quiz.total_attempts),
    String(quiz.completion_rate),
    String(quiz.average_score),
  ]);

  const csv = generateCSV(headers, rows);
  const filename = `quiz-analytics-${format(new Date(), "yyyy-MM-dd")}.csv`;
  downloadFile(csv, filename, "text/csv;charset=utf-8;");
}

// Export Full Report as PDF
export function exportProgressReportPDF(
  residentStats: ResidentStats[],
  quizStats: QuizStats[],
  overallStats: OverallStats
) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Title
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("Progress Report", pageWidth / 2, 20, { align: "center" });
  
  // Date
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(
    `Generated on ${format(new Date(), "MMMM d, yyyy 'at' h:mm a")}`,
    pageWidth / 2,
    28,
    { align: "center" }
  );

  // Summary Section
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Summary", 14, 42);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  const summaryData = [
    ["Total Residents", String(overallStats.total_residents)],
    ["Active Residents", String(overallStats.active_residents)],
    ["Total Quiz Attempts", String(overallStats.total_quiz_attempts)],
    ["Average Completion Rate", `${overallStats.average_completion_rate}%`],
    ["Average Score", `${overallStats.average_score}%`],
  ];

  autoTable(doc, {
    startY: 46,
    head: [["Metric", "Value"]],
    body: summaryData,
    theme: "striped",
    headStyles: { fillColor: [59, 130, 246] },
    margin: { left: 14, right: 14 },
    tableWidth: "auto",
  });

  // Resident Performance Section
  const residentTableY = (doc as any).lastAutoTable.finalY + 15;
  
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Resident Performance", 14, residentTableY);

  const residentTableData = residentStats.map((resident) => [
    resident.display_name,
    String(resident.total_attempts),
    String(resident.completed_quizzes),
    `${resident.average_score}%`,
    resident.last_activity
      ? format(new Date(resident.last_activity), "MMM d, yyyy")
      : "Never",
  ]);

  autoTable(doc, {
    startY: residentTableY + 4,
    head: [["Resident", "Attempts", "Completed", "Avg Score", "Last Activity"]],
    body: residentTableData,
    theme: "striped",
    headStyles: { fillColor: [59, 130, 246] },
    margin: { left: 14, right: 14 },
    styles: { fontSize: 9 },
  });

  // Quiz Analytics Section - Add new page if needed
  const quizTableY = (doc as any).lastAutoTable.finalY + 15;
  
  if (quizTableY > doc.internal.pageSize.getHeight() - 60) {
    doc.addPage();
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Quiz Analytics", 14, 20);
    
    const quizTableData = quizStats.map((quiz) => [
      quiz.quiz_title,
      String(quiz.total_attempts),
      `${quiz.completion_rate}%`,
      `${quiz.average_score}%`,
    ]);

    autoTable(doc, {
      startY: 24,
      head: [["Quiz", "Attempts", "Completion Rate", "Avg Score"]],
      body: quizTableData,
      theme: "striped",
      headStyles: { fillColor: [59, 130, 246] },
      margin: { left: 14, right: 14 },
      styles: { fontSize: 9 },
    });
  } else {
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Quiz Analytics", 14, quizTableY);

    const quizTableData = quizStats.map((quiz) => [
      quiz.quiz_title,
      String(quiz.total_attempts),
      `${quiz.completion_rate}%`,
      `${quiz.average_score}%`,
    ]);

    autoTable(doc, {
      startY: quizTableY + 4,
      head: [["Quiz", "Attempts", "Completion Rate", "Avg Score"]],
      body: quizTableData,
      theme: "striped",
      headStyles: { fillColor: [59, 130, 246] },
      margin: { left: 14, right: 14 },
      styles: { fontSize: 9 },
    });
  }

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text(
      `Page ${i} of ${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: "center" }
    );
  }

  // Download
  const filename = `progress-report-${format(new Date(), "yyyy-MM-dd")}.pdf`;
  doc.save(filename);
}
