package com.infosys.cloud.zb.domain;

public class Polyline {

    private Long id;
    private Long routes_id;
    private String lng;
    private String lat;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getRoutes_id() {
        return routes_id;
    }

    public void setRoutes_id(Long routes_id) {
        this.routes_id = routes_id;
    }

    public String getLng() {
        return lng;
    }

    public void setLng(String lng) {
        this.lng = lng;
    }

    public String getLat() {
        return lat;
    }

    public void setLat(String lat) {
        this.lat = lat;
    }
}
