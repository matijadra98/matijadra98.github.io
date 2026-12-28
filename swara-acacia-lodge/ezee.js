// The booking box from eZee (the lodge's own code from the old site), in our colours.
// If eZee does not load, the plain form that is already on the page stays.
(function () {
  var $ = window.jQuery, wrap = document.querySelector('.barwrap'), box = document.getElementById('bb_resBookingBox');
  if (!$ || !$.fn.bb_resBookingBox || !$.fn.datepicker || !wrap || !box) return;
  $(box).bb_resBookingBox({
    btnContainer: 'bb_resBookingBox', HotelId: 'swaraacacialodgeltd', type: 'htype', BodyLanguage: 'en',
    headerColor: '#ffffff', bodyColor: 'transparent', showborder: false, ShowHeader: '0', ShowInlineCSS: '1',
    boxwidth: '100', boxwidthtype: 'TYPE_PER', FontFamily: 'inherit', FontSize: '17', TextColor: '#50554a',
    InputBorderColor: 'transparent', InputbackColor: 'transparent', InputTextColor: '#1b1816',
    ButnBackColor: '#972f2b', ButnBorderColor: '#972f2b', ButnTextColor: '#ffffff', HeaderTextColor: '#1b1816',
    acr: true, ShowChild: true, rooms: false, promotion: true, defaultadult: 10, defaultchild: 10, defaultroom: 16,
    ShowNights: false, Nonights: 15, HTextCaption: 'Reservation', BtnTextCaption: 'Book Now',
    LblArrivalCaption: 'Check In', LblChkOutCaption: 'Check Out', LblNightsCaption: 'Nights', LblAdultsCaption: 'Adults',
    LblChildsCaption: 'Children', LblRoomsCaption: 'Rooms', LblPerRoomCaption: 'Per Room', LblPromoCaption: 'Promotion',
    Calinit: true, CalShowOn: 'both', CalDefaultDt: '+0w', CalChangeMonth: true, CalMinDate: '0', CalMaxDate: '',
    CalDtFormat: 'dd-mm-yy', CalCutoffDays: '1', CalImage: '1px -24px', CalBackColor: '#ffffff', CalHeaderColor: '#eaede4',
    CalCellActiveColor: '#1b1816', CalCellInActiveColor: '#cfd4c6'
  });
  if (!document.getElementById('eZ_chkin') || !document.getElementById('eZ_chkin').value) return;
  $('#eZ_adult').val('2');
  $('#bb_resBookingBox label').each(function () {
    var f = $(this).parent().find('input[type=text],select')[0];
    if (f) this.htmlFor = f.id;
  });
  $('#bb_resBookingBox .ui-datepicker-trigger').attr({ 'aria-label': 'Open calendar', tabindex: '-1' });
  wrap.classList.add('ez-on');
})();
