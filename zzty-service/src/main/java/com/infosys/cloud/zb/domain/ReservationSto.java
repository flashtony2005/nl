package com.infosys.cloud.zb.domain;

import java.util.List;

public class ReservationSto {

    Reservation reservation;
    List<Reseverionrule> data;
    List<Reseverionrule> deleted;

    public Reservation getReservation() {
        return reservation;
    }

    public void setReservation(Reservation reservation) {
        this.reservation = reservation;
    }

    public List<Reseverionrule> getData() {
        return data;
    }

    public void setData(List<Reseverionrule> data) {
        this.data = data;
    }

    public List<Reseverionrule> getDeleted() {
        return deleted;
    }

    public void setDeleted(List<Reseverionrule> deleted) {
        this.deleted = deleted;
    }
}
