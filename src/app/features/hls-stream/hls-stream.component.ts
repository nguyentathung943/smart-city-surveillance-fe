import { Component, ElementRef, AfterViewInit, ViewChild, inject, signal, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import Hls from 'hls.js';
import { StreamingService } from '../../core/services/streaming/streaming.service';
import { AuthStateService } from '../../core/services/auth/auth-state.service';
import { ReportIncidentModalComponent } from '../../shared/components/incident-report-modal/report-incident-modal.component';

@Component({
  selector: 'app-hls-stream',
  templateUrl: './hls-stream.component.html',
  imports: [ReportIncidentModalComponent],
  styleUrls: ['./hls-stream.component.scss']
})
export class HlsPlayerComponent implements AfterViewInit, OnDestroy {
  @ViewChild('video', { static: true }) videoRef!: ElementRef<HTMLVideoElement>;

  private route = inject(ActivatedRoute);
  private streaming = inject(StreamingService);
  private auth = inject(AuthStateService);
  private hls?: Hls;
  private streamingUrl = '';
  private onVis?: () => void;

  readonly isOperator = this.auth.isOperator;
  cameraId = 0;
  isLoading = signal(true);
  errorMessage = signal<string | null>(null);
  isShowReportIncidentPopup = signal(false);

  ngOnInit() {
    this.cameraId = Number(this.route.snapshot.paramMap.get('cameraId'));
  }

  ngAfterViewInit(): void {
    if (!Number.isFinite(this.cameraId) || this.cameraId <= 0) return;

    const token = this.auth.getToken();
    if (!token) return;

    this.streamingUrl = this.streaming.getStreamingUrl(this.cameraId);
    const video = this.videoRef?.nativeElement;
    if (!video) return;

    // video attrs
    video.muted = true;
    (video as any).playsInline = true;
    video.preload = 'auto';

    if (!Hls.isSupported()) return;

    this.hls = new Hls({
      lowLatencyMode: false,
      liveSyncDurationCount: 3,
      liveMaxLatencyDurationCount: 8,
      maxBufferLength: 15,
      maxMaxBufferLength: 30,
      backBufferLength: 25,
      capLevelToPlayerSize: true,
      maxBufferHole: 0.1,
      nudgeOffset: 0.1,
      nudgeMaxRetry: 5,
      fragLoadingMaxRetry: 6,
      fragLoadingRetryDelay: 500,
      manifestLoadingMaxRetry: 3,
      manifestLoadingRetryDelay: 500,

      xhrSetup: xhr => xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    });

    this.hls.attachMedia(video);
    this.hls.on(Hls.Events.MEDIA_ATTACHED, () => this.hls!.loadSource(this.streamingUrl));
    this.hls.on(Hls.Events.MANIFEST_PARSED, async () => {
      try { await video.play(); } catch {}
      this.isLoading.set(false);
    });

    this.hls.on(Hls.Events.ERROR, (_evt, data) => {
      if (data.details === Hls.ErrorDetails.BUFFER_STALLED_ERROR) {
        try {
          const t = Math.min((video.duration || video.currentTime + 0.11), video.currentTime + 0.1);
          video.currentTime = t;
        } catch {}
      }

      if (data.fatal) {
        switch (data.type) {
          case Hls.ErrorTypes.NETWORK_ERROR:
            this.hls?.startLoad();
            break;
          case Hls.ErrorTypes.MEDIA_ERROR:
            this.hls?.recoverMediaError();
            break;
          default:
            this.hls?.destroy();
        }
      }

      // user-facing error
      if (data.details === Hls.ErrorDetails.MANIFEST_LOAD_ERROR ||
          data.details === Hls.ErrorDetails.FRAG_LOAD_ERROR) {
        const msg = this.streaming.parseErrorData?.(data) ?? data.details ?? 'Playback error';
        this.errorMessage.set(msg);
        this.isLoading.set(false);
      }
    });

    const onVis = () => {
      if (document.hidden) {
        try { video.pause(); } catch {}
      } else {
        this.hls?.startLoad();
        void video.play();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    this.onVis = () => document.removeEventListener('visibilitychange', onVis);
  }

  ngOnDestroy(): void {
    this.onVis?.();
    this.hls?.destroy();
  }

  showReportIncidentPopupBtnClick() { this.isShowReportIncidentPopup.set(true); }
  onReportIncidentPopupClosed(_: { success: boolean }) { this.isShowReportIncidentPopup.set(false); }
}
