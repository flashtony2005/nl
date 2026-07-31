package com.infosys.cloud.file.web.rest;

import com.infosys.app.config.duplicatesubmit.PermitDuplicateSubmit;
import com.infosys.app.util.PathUtil;
import com.infosys.cloud.file.domain.File;
import com.infosys.cloud.file.repository.FileRepository;
import com.infosys.cloud.file.service.FileWebService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.OutputStream;
import java.io.UnsupportedEncodingException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Optional;
import java.util.regex.Matcher;
import org.apache.commons.lang3.StringUtils;
import org.springframework.http.*;
import org.springframework.util.MimeTypeUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@Tag(name = "附件信息上传下载 resource controller")
@RestController
public class FileOperationResource {

    private FileRepository repository;

    private FileWebService service;

    public FileOperationResource(FileRepository repository, FileWebService service) {
        this.repository = repository;
        this.service = service;
    }

    /**
     * 上传文件
     * @param file
     * @param table
     * @return
     * @throws IOException
     */
    @Operation(summary = "上传文件")
    @PostMapping("/api/file/upload")
    public ResponseEntity<String> upload(@RequestParam MultipartFile file, @RequestParam(required = false) String table)
        throws IOException {
        String filename = service.upload(file, table);
        return new ResponseEntity<>(filename, HttpStatus.OK);
    }

    /**
     * 上传文件并保存
     * @param file
     * @param fileData
     * @return
     * @throws IOException
     */
    @Operation(summary = "上传文件并保存")
    @PostMapping("/api/file/upload/save")
    @PermitDuplicateSubmit
    public ResponseEntity<File> upload(@RequestParam MultipartFile file, @ModelAttribute File fileData) throws IOException {
        String filename = service.upload(file, fileData.getTableName());
        fileData.setStoreName(filename.replaceAll("\\\\", "/"));
        fileData.setMimeType(file.getContentType());
        if (StringUtils.isEmpty(fileData.getFileName())) {
            fileData.setFileName(file.getOriginalFilename());
        }
        fileData.setName(fileData.getFileName().substring(0, fileData.getFileName().lastIndexOf(".")));
        fileData = repository.save(fileData);
        return new ResponseEntity<>(fileData, HttpStatus.OK);
    }

    /**
     * 下载文件
     * @param request
     * @return
     * @throws UnsupportedEncodingException
     */
    /* @GetMapping("/api/file/download/**")
    public ResponseEntity download(HttpServletRequest request) throws UnsupportedEncodingException {
        String file = PathUtil.extractPathFromPattern(request);
        byte[] b = service.getFile(file);
        HttpHeaders headers = new AttachmentHeaders(file);
        return new ResponseEntity(b, headers, HttpStatus.OK);
    }*/

    // 阈值 50MB
    private static final long MAX_FULL_READ_SIZE = 50 * 1024 * 1024L;

    @GetMapping("/api/file/download/**")
    public void download(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String file = PathUtil.extractPathFromPattern(request);
        String range = request.getHeader("Range");

        // 路径预处理（和service内部重复，也可以优化，这里保持一致）
        String safeFile = file
            .replaceAll("\\.\\.", "")
            .replaceAll("[/|\\\\]+", Matcher.quoteReplacement(java.io.File.separator))
            .replaceAll("^[/|\\\\]", "");
        String savePath = service.path();
        String filePath = savePath + java.io.File.separator + safeFile;
        java.io.File targetFile = new java.io.File(filePath);

        if (!targetFile.exists() || targetFile.isDirectory()) {
            response.sendError(HttpServletResponse.SC_NOT_FOUND, "文件不存在");
            return;
        }

        String fileName = targetFile.getName().toLowerCase();
        // 媒体后缀白名单
        boolean isMediaFile =
            fileName.endsWith(".mp4") ||
            fileName.endsWith(".jpg") ||
            fileName.endsWith(".jpeg") ||
            fileName.endsWith(".png") ||
            fileName.endsWith(".gif") ||
            fileName.endsWith(".webp");

        try (java.io.OutputStream out = response.getOutputStream()) {
            if (isMediaFile) {
                service.streamFile(file, out, range, response);
            } else {
                // 普通文件：原有下载逻辑不变
                String encodeName = URLEncoder.encode(targetFile.getName(), StandardCharsets.UTF_8.name());
                response.setContentType("application/octet-stream");
                response.setHeader("Content-Disposition", "attachment;filename=\"" + encodeName + "\"");

                long fileSize = targetFile.length();
                final long MAX_FULL_READ_SIZE = 1024 * 1024;
                if (fileSize <= MAX_FULL_READ_SIZE) {
                    byte[] data = service.getFile(file);
                    if (data != null) {
                        out.write(data);
                    }
                } else {
                    service.streamFile(file, out);
                }
            }
        } catch (IOException e) {
            System.out.println("文件流中断，客户端断开连接：" + targetFile);
        }
    }

    private static final List<Integer> THUMB_SIZE = List.of(128, 256, 512, 768, 1024);

    /**
     * 下载文件(缩略图)
     * @param scale
     * @param file
     * @return
     * @throws UnsupportedEncodingException
     */
    @GetMapping("/api/file/download/thumb/{scale}/{*file}")
    public ResponseEntity downloadThumb(@PathVariable int scale, @PathVariable String file) throws UnsupportedEncodingException {
        if (!THUMB_SIZE.contains(scale)) {
            return new ResponseEntity("无该分辨率缩略图", HttpStatus.BAD_REQUEST);
        }
        byte[] b = service.getFileThumb(file, scale);
        HttpHeaders headers = new AttachmentHeaders(file);
        return new ResponseEntity(b, headers, HttpStatus.OK);
    }

    private class AttachmentHeaders extends HttpHeaders {

        public AttachmentHeaders(String file) throws UnsupportedEncodingException {
            super();
            String fileName = file.substring(file.lastIndexOf("/") + 1);
            Optional<MediaType> mediaType = MediaTypeFactory.getMediaType(fileName);
            if (mediaType.isPresent()) {
                String mimeType = mediaType.get().toString();
                add("Content-Type", mimeType);
            } else {
                add("Content-Type", MimeTypeUtils.APPLICATION_OCTET_STREAM_VALUE);
            }
            String encodeName = URLEncoder.encode(service.getRealName(fileName), StandardCharsets.UTF_8);
            add("Content-Disposition", "attachment;filename=\"" + encodeName + "\";filename*=utf-8''" + encodeName);
            add("Pragma", "No-cache");
            add("Cache-Control", "No-cache");
            add("Expires", "0");
        }
    }
}
