package com.infosys.cloud.system.web.rest;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;
import javax.xml.parsers.DocumentBuilderFactory;
import javax.xml.parsers.ParserConfigurationException;
import org.apache.commons.lang3.StringUtils;
import org.apache.poi.hssf.usermodel.HSSFCellStyle;
import org.apache.poi.hssf.usermodel.HSSFWorkbook;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.w3c.dom.Document;
import org.w3c.dom.Node;
import org.w3c.dom.NodeList;
import org.xml.sax.SAXException;

@Tag(name = "数据导出 resource controller")
@RestController
@RequestMapping("/api/export-data")
public class ExportDataResource {

    /**
     * 导出excel
     * @param table
     * @return
     */
    @Operation(summary = "导出excel")
    @PostMapping(path = "/excel", produces = "application/vnd.ms-excel")
    public ResponseEntity<byte[]> excel(@RequestBody RawTable table) throws IOException {
        Table data = parseTable(table.getTable());
        HSSFWorkbook wb = new HSSFWorkbook();
        Sheet sheet = wb.createSheet("数据导出");
        HSSFCellStyle wrapTextStyle = wb.createCellStyle();
        wrapTextStyle.setWrapText(true);
        int rowNum = 0;
        Cell cell;
        Row row = sheet.createRow(rowNum++);
        for (int i = 0; i < data.getHead().size(); i++) {
            cell = row.createCell(i);
            cell.setCellValue(data.getHead().get(i));
            sheet.setColumnWidth(i, 5000);
        }
        for (List<String> tmp : data.getRow()) {
            row = sheet.createRow(rowNum++);
            for (int i = 0; i < tmp.size(); i++) {
                cell = row.createCell(i);
                String str = tmp.get(i);
                if (StringUtils.isNotEmpty(str) && str.contains("\n")) cell.setCellStyle(wrapTextStyle);
                cell.setCellValue(str);
            }
        }
        byte[] b = null;
        try (ByteArrayOutputStream os = new ByteArrayOutputStream()) {
            wb.write(os);
            b = os.toByteArray();
        } catch (IOException e) {
            e.printStackTrace();
        }
        wb.close();
        return new ResponseEntity<>(b, HttpStatus.OK);
    }

    /**
     * 导出text
     * @param table
     * @return
     */
    @Operation(summary = "导出text")
    @PostMapping(path = "/text", produces = "text/plain;charset=UTF-8")
    public ResponseEntity<String> text(@RequestBody RawTable table) {
        Table data = parseTable(table.getTable());
        StringBuilder sb = new StringBuilder();
        sb.append(String.join(table.getDelimiter(), data.getHead())).append("\r\n");
        for (List<String> tmp : data.getRow()) {
            List<String> t = tmp
                .stream()
                .map(s -> {
                    if (StringUtils.isNotEmpty(s)) return s.replace("\n", "|");
                    return s;
                })
                .collect(Collectors.toList());
            sb.append(String.join(table.getDelimiter(), t)).append("\r\n");
        }
        return new ResponseEntity<>(sb.toString(), HttpStatus.OK);
    }

    /**
     *  table的html代码转换成Table对象
     * @param tableHtml
     * @return
     */
    private Table parseTable(String tableHtml) {
        String mTableHtml = tableHtml
            .replaceAll("<br\\s*\\/?>", "\n") // 替换回车
            .replaceAll("&nbsp;", " "); // 替换空格
        Table table = new Table();
        Document doc = toXml(mTableHtml);
        NodeList ths = doc.getElementsByTagName("th");
        for (int i = 0; i < ths.getLength(); i++) {
            Node th = ths.item(i);
            table.getHead().add(th.getTextContent());
        }
        NodeList trs = doc.getElementsByTagName("tbody").item(0).getChildNodes();
        for (int i = 0; i < trs.getLength(); i++) {
            Node tr = trs.item(i);
            if ("tr".equals(tr.getNodeName())) {
                List<String> row = new ArrayList<>();
                NodeList tds = tr.getChildNodes();
                for (int j = 0; j < tds.getLength(); j++) {
                    Node td = tds.item(j);
                    if ("td".equals(td.getNodeName())) {
                        row.add(td.getTextContent());
                    }
                }
                table.getRow().add(row);
            }
        }
        return table;
    }

    /**
     * 字符串转 org.w3c.Document
     * @param str
     * @return
     */
    private Document toXml(String str) {
        DocumentBuilderFactory documentBuilderFactory = DocumentBuilderFactory.newInstance();
        Document doc = null;
        try (InputStream is = new ByteArrayInputStream(str.getBytes(StandardCharsets.UTF_8))) {
            doc = documentBuilderFactory.newDocumentBuilder().parse(is);
        } catch (SAXException | IOException | ParserConfigurationException e) {
            e.printStackTrace();
        }
        return doc;
    }

    private static class Table {

        private List<String> head = new ArrayList<>();
        private List<List<String>> row = new ArrayList<>();

        public List<String> getHead() {
            return head;
        }

        public void setHead(List<String> head) {
            this.head = head;
        }

        public List<List<String>> getRow() {
            return row;
        }

        public void setRow(List<List<String>> row) {
            this.row = row;
        }
    }

    @Schema(name = "导出表格")
    public static class RawTable {

        @Schema(name = "表格html")
        private String table;

        @Schema(name = "分隔符")
        private String delimiter = "\t";

        public String getTable() {
            return table;
        }

        public void setTable(String table) {
            this.table = table;
        }

        public String getDelimiter() {
            return delimiter;
        }

        public void setDelimiter(String delimiter) {
            this.delimiter = delimiter;
        }
    }
}
