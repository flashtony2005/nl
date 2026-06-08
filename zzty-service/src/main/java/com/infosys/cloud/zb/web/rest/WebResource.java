package com.infosys.cloud.zb.web.rest;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.app.service.dto.DictionaryDto;
import com.infosys.cloud.common.client.FileClient;
import com.infosys.cloud.zb.config.WxxcxProperties;
import com.infosys.cloud.zb.domain.*;
import com.infosys.cloud.zb.repository.*;
import com.infosys.cloud.zb.service.*;
import com.infosys.cloud.zb.web.rest.dto.ZzabDTO;
import com.infosys.cloud.zb.web.rest.dto.ZzacDTO;
import com.infosys.cloud.zb.web.rest.dto.ZzadDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.annotation.security.PermitAll;
import java.util.*;
import java.util.stream.Collectors;
import org.apache.commons.logging.Log;
import org.apache.commons.logging.LogFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

@Tag(name = "web resource controller")
@RestController
@RequestMapping(path = "/api/web")
public class WebResource {

    private Log log = LogFactory.getLog(WebResource.class);

    @Autowired
    private JdbcTemplateP jdbcTemplateP;

    @Autowired
    private ChannelRepository channelRepository;

    @Autowired
    private MarkerRepository markerRepository;

    @Autowired
    private RouterRepository routerRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ArticleRepository articleRepository;

    @Autowired
    private ArticleCategoryRepository articleCategoryRepository;

    @Autowired
    private MarkerCategoryMappingRepository markerCategoryMappingRepository;

    @Autowired
    private ArticleCategoryMappingRepository articleCategoryMappingRepository;

    @Autowired
    private MarkerService markerService;

    @Autowired
    private ReservationRepository reservationRepository;

    @Autowired
    private UsereservationRepository usereservationRepository;

    @Autowired
    private ReseverionruleRepository reseverionruleRepository;

    @Autowired
    private WxxcxProperties wxxcxProperties;

    @Autowired
    private ZzagRepository zzagRepository;

    @Autowired
    private ZzaiRepository zzaiRepository;

    @Autowired
    private ZzagService zzagService;

    @Autowired
    private ZzahService zzahService;

    @Autowired
    private ZzaeService zzaeService;

    @Autowired
    private ZzabService zzabService;

    @Autowired
    private ZzacService zzacService;

    @Autowired
    private ZzadService zzadService;

    @Autowired
    private ZzaaService zzaaService;

    @Autowired
    private ZzaeRepository zzaeRepository;

    @Autowired
    private ZzafService zzafService;

    @Autowired
    private ZzafRepository zzafRepository;

    @Autowired
    private ZzabRepository zzabRepository;

    @Autowired
    private FileClient fileClient;

    /**
     * 所有频道
     *
     * @return 所有频道
     */
    @Operation(summary = "所有频道")
    @GetMapping("/channels")
    public ResponseEntity<List<Channel>> channels() {
        return new ResponseEntity<>(channelRepository.findAllByCanDelOrderByOrderNumAscIdAsc(0l), HttpStatus.OK);
    }

    /**
     * 频道信息
     *
     * @param id 频道id
     * @return 频道信息
     */
    @Operation(summary = "频道信息")
    @GetMapping("/channel/{id}")
    public ResponseEntity<Channel> channel(@PathVariable Long id) {
        return channelRepository.findById(id).map(entity -> new ResponseEntity<>(entity, HttpStatus.OK)).orElseThrow();
    }

    /**
     * 频道所有标示点
     *
     * @param id 频道id
     * @return 频道所有标示点
     */
    @Operation(summary = "频道所有标示点")
    @GetMapping("/channel/{id}/markers")
    public ResponseEntity<List<Marker>> channelMarkers(@PathVariable String id) {
        return new ResponseEntity<>(markerRepository.findAllByChannelIdAndStatusOrderByOrderNumAscIdAsc(id, "1"), HttpStatus.OK);
    }

    /**
     * 所有标示点
     *
     * @return 所有标示点
     */
    @Operation(summary = "所有标示点")
    @GetMapping("/markers")
    public ResponseEntity<List<Marker>> markers() {
        return new ResponseEntity<>(markerRepository.findAllByStatusOrderByOrderNumAscIdAsc("1"), HttpStatus.OK);
    }

    /**
     * 标示点信息
     *
     * @param id 标示点id
     * @return 标示点信息
     */
    @Operation(summary = "标示点信息")
    @GetMapping("/marker/{id}")
    public ResponseEntity<Marker> marker(@PathVariable Long id) {
        return markerRepository.findById(id).map(entity -> new ResponseEntity<>(entity, HttpStatus.OK)).orElseThrow();
    }

    /**
     * 所有线路
     *
     * @return 所有线路
     */
    @Operation(summary = "所有线路")
    @GetMapping("/routers")
    public ResponseEntity<List<Router>> routers() {
        return new ResponseEntity<>(routerRepository.findAllByStatusOrderByOrderNumAscIdAsc(1l), HttpStatus.OK);
    }

    /**
     * 线路信息
     *
     * @param id 线路id
     * @return 线路信息
     */
    @Operation(summary = "线路信息")
    @GetMapping("/router/{id}")
    public ResponseEntity<Router> router(@PathVariable Long id) {
        return routerRepository
            .findById(id)
            .map(entity -> {
                try {
                    entity.setMarkerList(objectMapper.writeValueAsString(routerMarkers(id).getBody()));
                } catch (JsonProcessingException ignored) {}
                return new ResponseEntity<>(entity, HttpStatus.OK);
            })
            .orElseThrow();
    }

    /**
     * 所有文章
     *
     * @return 所有文章
     */
    @Operation(summary = "所有文章")
    @GetMapping("/articles")
    public ResponseEntity<List<Article>> articles() {
        return new ResponseEntity<>(articleRepository.findAllByStatusOrderByOrderNumberAscIdAsc("1"), HttpStatus.OK);
    }

    /**
     * 文章信息
     *
     * @param id 文章点id
     * @return 文章信息
     */
    @Operation(summary = "文章信息")
    @GetMapping("/article/{id}")
    public ResponseEntity<Article> article(@PathVariable Integer id) {
        return articleRepository.findById(id).map(entity -> new ResponseEntity<>(entity, HttpStatus.OK)).orElseThrow();
    }

    /**
     * 所有栏目
     *
     * @return 所有栏目
     */
    @Operation(summary = "所有栏目")
    @GetMapping("/articleCategorys")
    public ResponseEntity<List<ArticleCategory>> articleCategorys() {
        return new ResponseEntity<>(articleCategoryRepository.findAll(), HttpStatus.OK);
    }

    /**
     * 栏目信息
     *
     * @param id 栏目点id
     * @return 栏目信息
     */
    @Operation(summary = "栏目信息")
    @GetMapping("/articleCategory/{id}")
    public ResponseEntity<ArticleCategory> articleCategory(@PathVariable Integer id) {
        return articleCategoryRepository.findById(id).map(entity -> new ResponseEntity<>(entity, HttpStatus.OK)).orElseThrow();
    }

    /**
     * 栏目景点信息
     *
     * @param categoryId 栏目点categoryId
     * @return 栏目景点信息
     */
    @Operation(summary = "栏目景点信息")
    @GetMapping("/markerCategoryMapping/{categoryId}")
    public ResponseEntity<List<Map>> markerCategoryMapping(@PathVariable Integer categoryId) {
        return new ResponseEntity<>(markerCategoryMappingRepository.getMarkerList(categoryId), HttpStatus.OK);
    }

    /**
     * 栏目文章信息
     *
     * @param categoryId 栏目点categoryId
     * @return 栏目文章信息
     */
    @Operation(summary = "栏目文章信息")
    @GetMapping("/articleCategoryMapping/{categoryId}")
    public ResponseEntity<List<Map>> articleCategoryMapping(@PathVariable Integer categoryId) {
        return new ResponseEntity<>(articleCategoryMappingRepository.getArticleList(categoryId), HttpStatus.OK);
    }

    /**
     * 线路所有标示点
     *
     * @param id 线路id
     * @return 线路所有标示点
     *//*
    @Operation(summary = "线路所有标示点")
    @GetMapping("/router/{id}/markers")
    public ResponseEntity<List<Marker>> routerMarkers(@PathVariable Long id) {
        return routerRepository
            .findById(id)
            .map(entity -> {
                List<Marker> markers = null;
                if (StringUtils.hasText(entity.getMarkerList())) {
                    try {
                        List<Long> ids = objectMapper.readValue(entity.getMarkerList(), new TypeReference<>() {});
                        if (ids.size() > 0) {
                            markers = markerRepository.findAllById(ids);
                        }
                    } catch (JsonProcessingException ignored) {}
                }
                if (markers == null) {
                    markers = new ArrayList<>();
                }
                return new ResponseEntity<>(markers, HttpStatus.OK);
            })
            .orElseThrow();
    }*/

    /**
     * 线路所有标示点
     *
     * @param id 线路id
     * @return 线路所有标示点
     */
    @Operation(summary = "线路所有标示点")
    @GetMapping("/router/{id}/markers")
    public ResponseEntity<List> routerMarkers(@PathVariable Long id) {
        return routerRepository
            .findById(id)
            .map(entity -> {
                List markers = null;
                if (StringUtils.hasText(entity.getMarkerList())) {
                    try {
                        List<String> ids = objectMapper.readValue(entity.getMarkerList(), new TypeReference<>() {});
                        if (ids.size() > 0) {
                            markers = markerService.getMarkerList(String.join(",", ids));
                        }
                    } catch (JsonProcessingException ignored) {}
                }
                if (markers == null) {
                    markers = new ArrayList<>();
                }
                return new ResponseEntity<>(markers, HttpStatus.OK);
            })
            .orElseThrow();
    }

    /**
     * 获取原系统资源
     *
     * @param fileSavePath 文件保存路径
     */
    /*@Operation(summary = "获取原系统资源")
    @GetMapping("/fetch-picture")
    public void fetchPicture(@Value("${file.save-path}") String fileSavePath) {
        String[] sqls = new String[] {
            "select photo from channel",
            "select photo from router",
            "select photo_list from router",
            "select photo from marker",
            "select photo_list from marker",
            "select explain_cn from marker",
            "select explain_en from marker",
            "select thumbnail from article",
            "select icon from article_category",
        };
        RestTemplate restTemplate = new RestTemplate();
        Arrays
            .stream(sqls)
            .forEach(sql -> {
                jdbcTemplateP
                    .queryForList(sql, String.class)
                    .stream()
                    .filter(StringUtils::hasText)
                    .forEach(fileName -> {
                        byte[] b = restTemplate.getForObject("https://spcm.zsbtv.com.cn/zb/" + fileName, byte[].class);
                        File file = new File(fileSavePath + fileName);
                        file.getParentFile().mkdirs();
                        try (FileOutputStream os = new FileOutputStream(file)) {
                            assert b != null;
                            os.write(b);
                            log.info(fileName + "->" + file.getAbsolutePath());
                        } catch (Exception ignored) {}
                    });
            });
    }*/

    /**
     * 搜索标示点
     *
     * @param channelId 频道id
     * @param data 搜索条件
     * @return 搜索标示点
     */
    @Operation(summary = "搜索标示点")
    @PostMapping("/searchMarkers")
    @ResponseBody
    public ResponseEntity<List<Marker>> searchMarkers(
        @RequestParam(required = false) String channelId,
        @RequestBody(required = false) Map data
    ) {
        if (data == null) {
            data = new HashMap();
        }
        return new ResponseEntity<>(markerService.searchMarkers(channelId, data), HttpStatus.OK);
    }

    /**
     * 栏目文章信息
     *
     * @param time 时间
     * @return 栏目文章信息
     */
    @Operation(summary = "栏目文章信息")
    @GetMapping("/reservation/{time}")
    public ResponseEntity<List<Map>> reservation(@PathVariable String time) {
        return new ResponseEntity<>(reservationRepository.getReservationList(time), HttpStatus.OK);
    }

    /**
     * 用户预定表保存
     * @param entity 用户预定表数据
     * @return 保存结果
     */
    @Operation(summary = "用户预定表保存")
    @PutMapping("/saveUsereservation")
    public ResponseEntity<Usereservation> saveUsereservation(@RequestBody Usereservation entity) {
        Usereservation usereservation = usereservationRepository.findByReservationruleidAndState(entity.getReservationruleid(), 0);
        if (usereservation != null) {
            return new ResponseEntity("本时间段已预约", HttpStatus.BAD_REQUEST);
        }
        Reseverionrule reseverionrule = reseverionruleRepository.findById(entity.getReservationruleid()).orElseThrow();
        Integer usecount = usereservation.getUsecount() == null ? 1 : usereservation.getUsecount();
        if (usecount > reseverionrule.getRemcount()) {
            return new ResponseEntity("不能超过可预约人数", HttpStatus.BAD_REQUEST);
        }
        Usereservation newEntity = usereservationRepository.save(entity);
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 获取用户微信账户信息
     *
     * @param code
     * @return 获取用户微信账户信息
     */
    @Operation(summary = "获取用户微信账户信息")
    @GetMapping("/jscode2session")
    public ResponseEntity<String> jscode2session(@RequestParam String code) {
        String url =
            "https://api.weixin.qq.com/sns/jscode2session?appid=" +
            wxxcxProperties.getAppid() +
            "&secret=" +
            wxxcxProperties.getSecret() +
            "&js_code=" +
            code +
            "&grant_type=authorization_code";
        return new ResponseEntity<>(url, HttpStatus.OK);
    }

    /**
     *首页图片或视频
     *
     * @param limit 显示数量
     * @return 首页图片或视频
     */
    @Operation(summary = "赛事列表")
    @GetMapping("/zzaaList/{limit}")
    public ResponseEntity<List<Map>> zzaaList(@PathVariable Integer limit, @RequestParam(required = false) String zzaa03) {
        return new ResponseEntity<>(zzaaService.getMainList(limit, zzaa03), HttpStatus.OK);
    }

    /**
     * 热销课程列表
     *
     * @return 课程列表
     */
    @Operation(summary = "热销课程列表")
    @GetMapping("/getHotCourse")
    public ResponseEntity<List<Map>> getHotCourse() {
        return new ResponseEntity<>(zzabService.getHotCourse(), HttpStatus.OK);
    }

    /**
     * 课程信息
     *
     * @param id
     * @return 课程列表
     */
    @Operation(summary = "课程信息")
    @GetMapping("/zzab/{id}")
    public ResponseEntity<ZzabDTO> zzab(@PathVariable Long id) {
        return new ResponseEntity<>(zzabService.findById(id), HttpStatus.OK);
    }

    /**
     * 农场研学信息
     *
     * @param id
     * @return 农场研学信息
     */
    @Operation(summary = "农场研学信息")
    @GetMapping("/zzac/{id}")
    public ResponseEntity<ZzacDTO> zzac(@PathVariable Long id) {
        return new ResponseEntity<>(zzacService.findById(id), HttpStatus.OK);
    }

    /**
     * 团建活动信息
     *
     * @param id
     * @return 团建活动信息
     */
    @Operation(summary = "团建活动信息")
    @GetMapping("/zzad/{id}")
    public ResponseEntity<ZzadDTO> zzad(@PathVariable Long id) {
        return new ResponseEntity<>(zzadService.findById(id), HttpStatus.OK);
    }

    /**
     * 找搭子信息
     *
     * @param id
     * @return 找搭子信息
     */
    @Operation(summary = "找搭子信息")
    @GetMapping("/zzae/{id}")
    public ResponseEntity<Zzae> zzae(@PathVariable Long id) {
        return new ResponseEntity<>(zzaeRepository.findById(id).orElseThrow(), HttpStatus.OK);
    }

    /**
     * 体育信息
     *
     * @param id
     * @return 体育信息
     */
    @Operation(summary = "体育信息")
    @GetMapping("/zzaf/{id}")
    public ResponseEntity<Zzaf> zzaf(@PathVariable Long id) {
        return new ResponseEntity<>(zzafRepository.findById(id).orElseThrow(), HttpStatus.OK);
    }

    /**
     * 赛事信息
     *
     * @param id
     * @return 赛事信息
     */
    @Operation(summary = "赛事信息")
    @GetMapping("/zzag/{id}")
    public ResponseEntity<Zzag> zzag(@PathVariable Long id) {
        return new ResponseEntity<>(zzagRepository.findById(id).orElseThrow(), HttpStatus.OK);
    }

    /**
     * 企业信息
     *
     * @param id
     * @return 企业信息
     */
    @Operation(summary = "企业信息")
    @GetMapping("/zzai/{id}")
    public ResponseEntity<Zzai> zzai(@PathVariable Long id) {
        return new ResponseEntity<>(zzaiRepository.findById(id).orElseThrow(), HttpStatus.OK);
    }

    /**
     * 场地信息
     *
     * @param id
     * @return 场地信息
     */
    @Operation(summary = "场地信息")
    @GetMapping("/zzah/{id}")
    public ResponseEntity<Zzah> zzah(@PathVariable Long id) {
        return new ResponseEntity<>(zzahService.findById(id), HttpStatus.OK);
    }

    /**
     * 课程列表
     *
     * @param zzab02
     * @param zzab03
     * @return 课程列表
     */
    @Operation(summary = "课程列表")
    @GetMapping("/zzabList/{zzab02}/{zzab03}")
    public ResponseEntity<List<Map>> zzabList(@PathVariable String zzab02, @PathVariable String zzab03) {
        return new ResponseEntity<>(zzabService.getList(zzab02, zzab03), HttpStatus.OK);
    }

    /**
     * 农场研学列表
     *
     * @param limit
     * @param zzac03
     * @return 农场研学列表
     */
    @Operation(summary = "农场研学列表")
    @GetMapping("/zzacList/{limit}")
    public ResponseEntity<List<Map>> zzacList(@PathVariable Integer limit, @RequestParam(required = false) String zzac03) {
        return new ResponseEntity<>(zzacService.getList(limit, zzac03), HttpStatus.OK);
    }

    /**
     * 团建活动列表
     *
     * @param limit
     * @param zzad03
     * @return 团建活动列表
     */
    @Operation(summary = "团建活动列表")
    @GetMapping("/zzadList/{limit}")
    public ResponseEntity<List<Map>> zzadList(@PathVariable Integer limit, @RequestParam(required = false) String zzad03) {
        return new ResponseEntity<>(zzadService.getList(limit, zzad03), HttpStatus.OK);
    }

    /**
     *赛事列表
     *
     * @param limit 显示数量
     * @return 赛事列表
     */
    @Operation(summary = "赛事列表")
    @GetMapping("/zzagList/{limit}")
    public ResponseEntity<List<Map>> zzagList(@PathVariable Integer limit, @RequestParam(required = false) String zzag02) {
        if (limit > 0) { //首页显示
            return new ResponseEntity<>(zzagRepository.getList(limit), HttpStatus.OK);
        } else {
            return new ResponseEntity<>(zzagService.getAllList(zzag02), HttpStatus.OK);
        }
    }

    /**
     *场地列表
     *
     * @param limit 显示数量
     * @return 场地列表
     */
    @Operation(summary = "场地列表")
    @GetMapping("/zzahList/{limit}")
    public ResponseEntity<List<Map>> zzahList(
        @PathVariable Integer limit,
        @RequestParam(required = false) String code,
        @RequestParam(required = false) String zzah02
    ) {
        return new ResponseEntity<>(zzahService.getList(code, zzah02), HttpStatus.OK);
    }

    /**
     *找搭子列表
     *
     * @param limit 显示数量
     * @return 找搭子列表
     */
    @Operation(summary = "找搭子列表")
    @GetMapping("/zzaeList/{limit}")
    public ResponseEntity<List<Map>> zzaeList(
        @PathVariable Integer limit,
        @RequestParam(required = false) String code,
        @RequestParam(required = false) String zzae03
    ) {
        return new ResponseEntity<>(zzaeService.getAllList(code, zzae03), HttpStatus.OK);
    }

    /**
     * 数据字典列表
     * @param code
     * @return
     */
    @Operation(summary = "数据字典列表")
    @GetMapping("/getDict/{code}")
    public ResponseEntity getDict(@PathVariable String code) {
        String sql = "select * from dictionary where catalog_code=?";
        return new ResponseEntity<>(jdbcTemplateP.queryForList(sql, code), HttpStatus.OK);
    }

    /**
     * 附件列表
     * @param table
     * @param id
     * @return
     */
    @Operation(summary = "附件列表")
    @GetMapping("/getFileList/{table}/{id}")
    public ResponseEntity getDict(@PathVariable String table, @PathVariable String id) {
        return new ResponseEntity<>(fileClient.list(table, id), HttpStatus.OK);
    }
}
