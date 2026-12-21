package com.crane3d.configurator;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(CraneExportPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
