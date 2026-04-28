package com.autoclicker.FloatWindow

import android.content.Context
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.BaseAdapter
import android.widget.Filter
import android.widget.Filterable
import android.widget.TextView
import android.text.TextUtils
import android.util.TypedValue
import android.graphics.Rect

class TaskSpinnerAdapter(private val context: Context, private val taskList: MutableList<Pair<String, String>>) : BaseAdapter(), Filterable {
    private var originalTaskList: List<Pair<String, String>> = ArrayList(taskList)
    private var filteredTaskList: List<Pair<String, String>> = ArrayList(taskList)
    private val filter = TaskFilter()

    override fun getCount(): Int {
        return filteredTaskList.size
    }

    override fun getItem(position: Int): Pair<String, String> {
        return filteredTaskList[position]
    }

    override fun getItemId(position: Int): Long {
        return position.toLong()
    }

    override fun getView(position: Int, convertView: View?, parent: ViewGroup?): View {
        val view: View
        val holder: ViewHolder

        if (convertView == null) {
            view = LayoutInflater.from(context).inflate(android.R.layout.simple_spinner_item, parent, false)
            holder = ViewHolder()
            holder.textView = view.findViewById(android.R.id.text1)
            view.tag = holder
        } else {
            view = convertView
            holder = view.tag as ViewHolder
        }

        val task = filteredTaskList[position]
        holder.textView.text = task.second
        
        // 设置文字尺寸
        holder.textView.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
        
        // 自动缩略显示（中间缩略显示，两头明文显示）
        holder.textView.ellipsize = TextUtils.TruncateAt.MIDDLE
        holder.textView.maxLines = 1

        return view
    }

    override fun getDropDownView(position: Int, convertView: View?, parent: ViewGroup?): View {
        val view: View
        val holder: ViewHolder

        if (convertView == null) {
            view = LayoutInflater.from(context).inflate(android.R.layout.simple_spinner_dropdown_item, parent, false)
            holder = ViewHolder()
            holder.textView = view.findViewById(android.R.id.text1)
            view.tag = holder
        } else {
            view = convertView
            holder = view.tag as ViewHolder
        }

        val task = filteredTaskList[position]
        holder.textView.text = task.second
        
        // 设置文字尺寸
        holder.textView.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
        
        // 自动缩略显示（中间缩略显示，两头明文显示）
        holder.textView.ellipsize = TextUtils.TruncateAt.MIDDLE
        holder.textView.maxLines = 1
        
        // 改变视图高度（根据屏幕百分比）
        val screenHeight = context.resources.displayMetrics.heightPixels
        val itemHeight = (screenHeight * 0.06).toInt() // 6% of screen height
        view.layoutParams.height = itemHeight

        return view
    }

    override fun getFilter(): Filter {
        return filter
    }

    fun updateTaskList(newTaskList: List<Pair<String, String>>) {
        originalTaskList = ArrayList(newTaskList)
        filteredTaskList = ArrayList(newTaskList)
        notifyDataSetChanged()
    }

    private inner class ViewHolder {
        lateinit var textView: TextView
    }

    private inner class TaskFilter : Filter() {
        override fun performFiltering(constraint: CharSequence?): FilterResults {
            val results = FilterResults()
            val filteredList = mutableListOf<Pair<String, String>>()

            if (constraint.isNullOrEmpty()) {
                filteredList.addAll(originalTaskList)
            } else {
                val filterPattern = constraint.toString().lowercase().trim()
                for (task in originalTaskList) {
                    if (task.second.lowercase().contains(filterPattern)) {
                        filteredList.add(task)
                    }
                }
            }

            results.values = filteredList
            results.count = filteredList.size
            return results
        }

        override fun publishResults(constraint: CharSequence?, results: FilterResults?) {
            @Suppress("UNCHECKED_CAST")
            filteredTaskList = results?.values as? List<Pair<String, String>> ?: emptyList()
            notifyDataSetChanged()
        }
    }
}