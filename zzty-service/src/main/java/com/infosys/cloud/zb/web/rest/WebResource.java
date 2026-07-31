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
    private ObjectMapper objectMapper;

    @Autowired
    private WxxcxProperties wxxcxProperties;

    @Autowired
    private ZzagRepository zzagRepository;

    @Autowired
    private ZzaiRepository zzaiRepository;

    @Autowired
    private ZzajRepository zzajRepository;

    @Autowired
    private ZzakRepository zzakRepository;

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
    private ZzakService zzakService;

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
    @Operation(summary = "首页图片或视频")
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
     * 场地建设
     *
     * @param id
     * @return 场地建设
     */
    @Operation(summary = "场地建设")
    @GetMapping("/zzaj/{id}")
    public ResponseEntity<Zzaj> zzaj(@PathVariable Long id) {
        return new ResponseEntity<>(zzajRepository.findById(id).orElseThrow(), HttpStatus.OK);
    }

    /**
     * 视频号教学
     *
     * @param id
     * @return 视频号教学
     */
    @Operation(summary = "视频号教学")
    @GetMapping("/zzak/{id}")
    public ResponseEntity<Zzak> zzak(@PathVariable Long id) {
        return new ResponseEntity<>(zzakRepository.findById(id).orElseThrow(), HttpStatus.OK);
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
    public ResponseEntity<List<Map>> zzabList(
        @PathVariable String zzab02,
        @PathVariable String zzab03,
        @RequestParam(required = false) String zzab04
    ) {
        return new ResponseEntity<>(zzabService.getList(zzab02, zzab03, zzab04), HttpStatus.OK);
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
     * 视频号教学列表
     *
     * @param zzak02
     * @return 视频号教学列表
     */
    @Operation(summary = "视频号教学列表")
    @GetMapping("/zzakList/{zzak02}")
    public ResponseEntity<List<Map>> zzakbList(@PathVariable String zzak02, @RequestParam(required = false) String zzak06) {
        return new ResponseEntity<>(zzakService.getList(zzak02, zzak06), HttpStatus.OK);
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
