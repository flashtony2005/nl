package com.infosys.cloud.file.service;

import cn.hutool.core.img.Img;
import cn.hutool.core.io.FileUtil;
import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.file.repository.FileRepository;
import jakarta.servlet.http.HttpServletResponse;
import java.awt.*;
import java.io.*;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.apache.commons.lang3.StringUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.http.MediaTypeFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.MimeType;
import org.springframework.util.MimeTypeUtils;
import org.springframework.web.multipart.MultipartFile;

/**
 * <p>file Service</p>
 *
 * @author: zyj
 * @date: 2020-12-28 17:06:27
 */
@Service
@Transactional
public class FileWebService {

    @Value("${file.save-path}")
    public String savePath;

    private static final List<String> acceptType = Arrays.asList(
        ".zip",
        ".rar",
        ".pdf",
        ".rtf",
        ".doc",
        ".docx",
        ".xls",
        ".xlsx",
        ".ppt",
        ".pptx"
    );

    private static final List<MimeType> acceptContentType = Arrays.asList(
        MimeTypeUtils.parseMimeType("image/*"),
        MimeTypeUtils.parseMimeType("text/plain"),
        MimeTypeUtils.parseMimeType("application/xml")
    );

    private JdbcTemplateP jdbcTemplateP;

    private FileRepository repository;

    public FileWebService(JdbcTemplateP jdbcTemplateP, FileRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 附件信息列表
     * @param search
     * @param pageable
     * @return
     */
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from file";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }

    /**
     * 上传文件
     * @param file
     * @param table
     * @return
     * @throws IOException
     */
    public String upload(MultipartFile file, String table) throws IOException {
        String savePath = getSavePath();
        String fileName = file.getOriginalFilename();
        String fileType = "";
        if (fileName.indexOf(".") != -1) {
            fileType = "." + fileName.substring(fileName.lastIndexOf(".") + 1).toLowerCase();
        }
        if (acceptType.contains(fileType) || matchContentType(file.getContentType(), fileName)) {
            fileName = System.currentTimeMillis() + fileType;
            if (StringUtils.isNotBlank(table)) {
                String subPath = table
                    .replaceAll("\\.", "")
                    .replaceAll("[/|\\\\]+", Matcher.quoteReplacement(File.separator))
                    .replaceAll("^[/|\\\\]", "");
                if (StringUtils.isNotEmpty(subPath)) {
                    fileName = subPath + File.separator + fileName;
                }
            }
            String filePath = savePath + File.separator + fileName;
            File newFile = new File(filePath);
            if (!newFile.getParentFile().exists()) {
                newFile.getParentFile().mkdirs();
            }
            file.transferTo(newFile);
        } else {
            throw new RuntimeException("非法文件类型");
        }
        return fileName;
    }

    private boolean matchContentType(String contentType, String fileName) {
        Optional<MediaType> mediaType = MediaTypeFactory.getMediaType(fileName);
        if (mediaType.isPresent()) {
            MimeType fMimeType = mediaType.get();
            MimeType mimeType = MimeTypeUtils.parseMimeType(contentType);
            for (MimeType type : acceptContentType) {
                if (type.includes(mimeType) && type.includes(fMimeType)) {
                    return true;
                }
            }
        }
        return false;
    }

    public byte[] getFile(String file) {
        String safeFile = file
            .replaceAll("\\.\\.", "") // 防止读取文件系统中的文件
            .replaceAll("[/|\\\\]+", Matcher.quoteReplacement(File.separator))
            .replaceAll("^[/|\\\\]", "");
        String savePath = getSavePath();
        String filePath = savePath + File.separator + safeFile;
        byte[] fileData = null;
        if (new File(filePath).exists()) {
            fileData = getFileFormDisk(filePath);
        }
        return fileData;
    }

    public static byte[] getFileFormDisk(String filePath) {
        InputStream is = null;
        ByteArrayOutputStream os = null;
        byte[] fileData = null;
        try {
            is = new FileInputStream(filePath);
            os = new ByteArrayOutputStream();
            byte[] b = new byte[1024];
            int i = 0;
            while ((i = is.read(b)) > 0) {
                os.write(b, 0, i);
            }
            os.flush();
            fileData = os.toByteArray();
        } catch (FileNotFoundException e) {
            e.printStackTrace();
        } catch (IOException e) {
            e.printStackTrace();
        } finally {
            try {
                if (is != null) is.close();
                if (os != null) os.close();
            } catch (IOException e) {
                e.printStackTrace();
            }
        }
        return fileData;
    }

    /**
     * 文件流式输出
     * @param file 相对路径
     * @param outputStream response输出流
     */
    public void streamFile(String file, OutputStream outputStream) throws IOException {
        String safeFile = file
            .replaceAll("\\.\\.", "")
            .replaceAll("[/|\\\\]+", Matcher.quoteReplacement(File.separator))
            .replaceAll("^[/|\\\\]", "");
        String savePath = getSavePath();
        String filePath = savePath + File.separator + safeFile;
        File targetFile = new File(filePath);
        if (!targetFile.exists()) {
            throw new FileNotFoundException("文件不存在");
        }

        try (InputStream in = new FileInputStream(targetFile)) {
            byte[] buffer = new byte[8192];
            int len;
            while ((len = in.read(buffer)) != -1) {
                outputStream.write(buffer, 0, len);
            }
            outputStream.flush();
        }
    }

    private static final Pattern RANGE_PATTERN = Pattern.compile("bytes=(\\d+)-(\\d*)");

    /**
     * 媒体文件流式输出【Controller媒体预览分支调用】
     * 路径校验已在Controller完成，本方法不再校验路径
     * @param file 相对文件路径
     * @param outputStream response输出流
     * @param range 请求头Range
     * @param response HttpServletResponse
     */
    public void streamFile(String file, OutputStream outputStream, String range, HttpServletResponse response) throws IOException {
        String savePath = path();
        File targetFile = new File(savePath, file);
        long fileLen = targetFile.length();
        String fileName = targetFile.getName().toLowerCase(Locale.ROOT);

        // ========= 设置MIME类型 =========
        boolean isVideo = fileName.endsWith(".mp4");
        boolean isImage =
            fileName.endsWith(".jpg") ||
            fileName.endsWith(".jpeg") ||
            fileName.endsWith(".png") ||
            fileName.endsWith(".gif") ||
            fileName.endsWith(".webp");

        if (isVideo) {
            response.setContentType("video/mp4");
        } else if (isImage) {
            if (fileName.endsWith(".png")) {
                response.setContentType("image/png");
            } else if (fileName.endsWith(".gif")) {
                response.setContentType("image/gif");
            } else if (fileName.endsWith(".webp")) {
                response.setContentType("image/webp");
            } else {
                response.setContentType("image/jpeg");
            }
        } else {
            response.setContentType("application/octet-stream");
        }

        long start = 0;
        long end = fileLen - 1;
        boolean useRange = false;

        // 仅视频处理Range，图片忽略Range请求
        if (isVideo && range != null && !range.isBlank()) {
            Matcher matcher = RANGE_PATTERN.matcher(range);
            if (matcher.find()) {
                useRange = true;
                start = Long.parseLong(matcher.group(1));
                String endStr = matcher.group(2);
                if (!endStr.isBlank()) {
                    end = Long.parseLong(endStr);
                }
                end = Math.min(end, fileLen - 1);
                if (start > end) {
                    response.setStatus(HttpServletResponse.SC_REQUESTED_RANGE_NOT_SATISFIABLE);
                    return;
                }
                response.setStatus(HttpServletResponse.SC_PARTIAL_CONTENT);
            }
        }

        // 视频声明支持分片
        if (isVideo) {
            response.setHeader("Accept-Ranges", "bytes");
            // ios小程序兼容
            response.setHeader("Cache-Control", "no-cache");
        }

        if (useRange) {
            response.setHeader("Content-Range", String.format("bytes %d-%d/%d", start, end, fileLen));
            response.setHeader("Content-Length", String.valueOf(end - start + 1));
        } else {
            response.setStatus(HttpServletResponse.SC_OK);
            response.setHeader("Content-Length", String.valueOf(fileLen));
        }

        // 文件读取输出
        try (InputStream in = new FileInputStream(targetFile)) {
            if (useRange) {
                in.skip(start);
            }
            byte[] buffer = new byte[8192];
            long remain = end - start + 1;
            int len;
            while (remain > 0 && (len = in.read(buffer, 0, (int) Math.min(buffer.length, remain))) != -1) {
                outputStream.write(buffer, 0, len);
                remain -= len;
            }
            outputStream.flush();
        }
    }

    public String path() {
        return getSavePath();
    }

    private String getSavePath() {
        return savePath;
    }

    public byte[] getFileThumb(String file, int scale) {
        String safeFile = file
            .replaceAll("\\.\\.", "") // 防止读取文件系统中的文件
            .replaceAll("[/|\\\\]+", Matcher.quoteReplacement(File.separator))
            .replaceAll("^[/|\\\\]", "");
        String savePath = getSavePath();
        String filePath = savePath + File.separator + safeFile;
        Optional<MediaType> mediaType = MediaTypeFactory.getMediaType(safeFile);
        return mediaType
            .map(type -> {
                byte[] fileData;
                if (MimeTypeUtils.parseMimeType("image/jpeg").includes(type) || MimeTypeUtils.parseMimeType("image/png").includes(type)) {
                    String fileType = "." + safeFile.substring(safeFile.lastIndexOf(".") + 1).toLowerCase();
                    String thumbPath = filePath.substring(0, filePath.lastIndexOf(".")) + "_thumb_" + scale + fileType;
                    File thumbFile = new File(thumbPath);
                    if (!thumbFile.exists() || thumbFile.length() == 0) {
                        Img srcImg = Img.from(FileUtil.file(filePath));
                        int width = srcImg.getImg().getWidth(null);
                        int height = srcImg.getImg().getHeight(null);
                        int thumbWidth = scale;
                        int thumbHeight = scale;
                        if (thumbWidth > width && thumbHeight > height) {
                            thumbWidth = width;
                            thumbHeight = height;
                        } else if (width > height) {
                            thumbHeight = height * thumbWidth / width;
                        } else {
                            thumbWidth = width * thumbHeight / height;
                        }
                        srcImg.scale(thumbWidth, thumbHeight).write(FileUtil.file(thumbPath));
                    }
                    fileData = getFileFormDisk(thumbPath);
                } else {
                    fileData = getFileFormDisk(filePath);
                }
                return fileData;
            })
            .orElseGet(() -> {
                byte[] fileData = null;
                if (new File(filePath).exists()) {
                    fileData = getFileFormDisk(filePath);
                }
                return fileData;
            });
    }

    public String getRealName(String fileName) {
        return fileName;
    }
}
