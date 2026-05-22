package com.infosys.cloud.zb.domain;

import java.util.List;

public class ArticleCategorySto {

    ArticleCategory articleCategory;
    List<MarkerCategoryMapping> data;
    List<ArticleCategoryMapping> dataArticle;

    public ArticleCategory getArticleCategory() {
        return articleCategory;
    }

    public void setArticleCategory(ArticleCategory articleCategory) {
        this.articleCategory = articleCategory;
    }

    public List<MarkerCategoryMapping> getData() {
        return data;
    }

    public void setData(List<MarkerCategoryMapping> data) {
        this.data = data;
    }

    public List<ArticleCategoryMapping> getDataArticle() {
        return dataArticle;
    }

    public void setDataArticle(List<ArticleCategoryMapping> dataArticle) {
        this.dataArticle = dataArticle;
    }
}
