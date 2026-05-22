package com.infosys.cloud.auth.web;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.web.savedrequest.HttpSessionRequestCache;
import org.springframework.security.web.savedrequest.SavedRequest;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.servlet.ModelAndView;

@Controller
@RequestMapping
public class PageController {

    @GetMapping("/login")
    public ModelAndView login(HttpServletRequest request, ModelAndView mv) {
        SavedRequest savedRequest = new HttpSessionRequestCache().getRequest(request, null);
        if (savedRequest == null) {
            mv.setViewName("/");
        } else {
            mv.addObject("prefix", "/uaa");
            mv.setViewName("login");
        }
        return mv;
    }

    @GetMapping("/")
    public String index(@Value("${page.home}") String homePage) {
        return "redirect:" + homePage;
    }
}
