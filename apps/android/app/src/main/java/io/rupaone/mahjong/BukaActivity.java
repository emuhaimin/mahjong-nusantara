package io.rupaone.mahjong;

import android.net.Uri;

import com.google.androidbrowserhelper.trusted.LauncherActivity;

/**
 * Shows the site through Chrome (Trusted Web Activity), where Google sign-in works; Google refuses it in a WebView.
 * The site recognises the application by ?app=android (mjnStoreApp in js/fx.js). An invitation keeps its #online/CODE.
 */
public class BukaActivity extends LauncherActivity {
    @Override
    protected Uri getLaunchingUrl() {
        return super.getLaunchingUrl().buildUpon().clearQuery().appendQueryParameter("app", "android").build();
    }
}
